import type {
  AudioBriefingTurn,
  CodexNoteItem,
  ConceptBridgeSynthesis,
  DeepDiveDossier,
  LibrarySearchHit,
  LibrarySearchResponse,
  RubricGradeResult,
  SavedTutorDiscussion,
  SrsCard,
  SrsSettings,
  SrsSummary,
  TutorChatMessage,
} from "../core/types";

// ── FSRS-5 DSR Scheduler (exact TypeScript port of backend/app/core/srs.py) ──

export const FSRS5_W: readonly number[] = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949,
  0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
  1.01925, 1.9395, 0.11, 0.29605, 2.2698,
  0.2315, 2.9898, 0.51655, 0.6621,
];

const FSRS_DECAY = -0.5;
const FSRS_FACTOR = 19.0 / 81.0;

export const DEFAULT_SRS_SETTINGS: SrsSettings = {
  scheduler: "fsrs",
  desired_retention: 0.9,
};

function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val));
}

function fsrsInitialStability(rating: 1 | 2 | 3 | 4): number {
  return Math.max(0.1, FSRS5_W[rating - 1]);
}

function fsrsInitialDifficulty(rating: 1 | 2 | 3 | 4): number {
  const d0 = FSRS5_W[4] - Math.exp(FSRS5_W[5] * (rating - 1)) + 1.0;
  return clamp(d0, 1.0, 10.0);
}

function fsrsRetrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1.0 + FSRS_FACTOR * (Math.max(0, elapsedDays) / stability), FSRS_DECAY);
}

function fsrsNextInterval(stability: number, desiredRetention: number): number {
  const r = clamp(desiredRetention, 0.8, 0.97);
  const raw = (stability / FSRS_FACTOR) * (Math.pow(r, 1.0 / FSRS_DECAY) - 1.0);
  return Math.max(1, Math.min(36500, Math.round(raw)));
}

function fsrsNextDifficulty(d: number, rating: 1 | 2 | 3 | 4): number {
  const delta = -FSRS5_W[6] * (rating - 3);
  const dPrime = d + delta * ((10.0 - d) / 9.0);
  const d0Easy = fsrsInitialDifficulty(4);
  return clamp(FSRS5_W[7] * d0Easy + (1.0 - FSRS5_W[7]) * dPrime, 1.0, 10.0);
}

function fsrsRecallStability(d: number, s: number, r: number, rating: 1 | 2 | 3 | 4): number {
  const hardPenalty = rating === 2 ? FSRS5_W[15] : 1.0;
  const easyBonus = rating === 4 ? FSRS5_W[16] : 1.0;
  const gain =
    Math.exp(FSRS5_W[8]) *
    (11.0 - d) *
    Math.pow(Math.max(0.1, s), -FSRS5_W[9]) *
    (Math.exp(FSRS5_W[10] * (1.0 - r)) - 1.0) *
    hardPenalty *
    easyBonus;
  return Math.max(0.1, s * (1.0 + gain));
}

function fsrsForgetStability(d: number, s: number, r: number): number {
  const nextS =
    FSRS5_W[11] *
    Math.pow(d, -FSRS5_W[12]) *
    (Math.pow(Math.max(0.1, s) + 1.0, FSRS5_W[13]) - 1.0) *
    Math.exp(FSRS5_W[14] * (1.0 - r));
  return Math.max(0.1, Math.min(s, nextS));
}

export interface FsrsStepResult {
  fsrs_stability: number;
  fsrs_difficulty: number;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  state: "learning" | "review" | "mastered";
  due_at: string;
  label: string;
}

export function computeFsrsNextClient(params: {
  stability?: number;
  difficulty?: number;
  elapsed_days?: number;
  repetitions?: number;
  lapses?: number;
  rating: 1 | 2 | 3 | 4;
  desired_retention?: number;
  nowMs?: number;
}): FsrsStepResult {
  const nowMs = params.nowMs ?? Date.now();
  const rTarget = clamp(params.desired_retention ?? DEFAULT_SRS_SETTINGS.desired_retention, 0.8, 0.97);
  const s = Number(params.stability || 0);
  const d = Number(params.difficulty || 0);
  const reps = Math.max(0, Math.floor(params.repetitions || 0));
  const lapseCount = Math.max(0, Math.floor(params.lapses || 0));
  const elapsed = Math.max(0, Number(params.elapsed_days || 0));
  const { rating } = params;

  let newS: number;
  let newD: number;
  if (s <= 0 || d <= 0 || (reps === 0 && lapseCount === 0)) {
    newS = fsrsInitialStability(rating);
    newD = fsrsInitialDifficulty(rating);
  } else {
    const rNow = fsrsRetrievability(elapsed, s);
    newD = fsrsNextDifficulty(d, rating);
    newS = rating === 1 ? fsrsForgetStability(d, s, rNow) : fsrsRecallStability(d, s, rNow, rating);
  }

  const syncedEf = Number(clamp(3.2 - (newD - 1.0) * 0.2, 1.3, 3.2).toFixed(2));
  if (rating === 1) {
    return {
      fsrs_stability: Number(newS.toFixed(4)),
      fsrs_difficulty: Number(newD.toFixed(4)),
      ease_factor: syncedEf,
      interval_days: 0,
      repetitions: 0,
      lapses: lapseCount + 1,
      state: "learning",
      due_at: new Date(nowMs + 10 * 60 * 1000).toISOString(),
      label: "10m",
    };
  }

  let newInterval = fsrsNextInterval(newS, rTarget);
  if (reps === 0 && rating === 2) newInterval = Math.max(1, Math.min(newInterval, 2));
  else if (reps === 0 && rating === 4) newInterval = Math.max(newInterval, 4);

  return {
    fsrs_stability: Number(newS.toFixed(4)),
    fsrs_difficulty: Number(newD.toFixed(4)),
    ease_factor: syncedEf,
    interval_days: newInterval,
    repetitions: reps + 1,
    lapses: lapseCount,
    state: newInterval >= 21 ? "mastered" : "review",
    due_at: new Date(nowMs + newInterval * 86400 * 1000).toISOString(),
    label: `${newInterval}d`,
  };
}

export function computeElapsedDaysClient(lastReviewedAt: string | null | undefined, nowMs = Date.now()): number {
  if (!lastReviewedAt) return 0;
  const parsed = Date.parse(lastReviewedAt);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, (nowMs - parsed) / 86400000);
}

export function computeNextIntervalsClientWithMode(
  card: Pick<SrsCard, "ease_factor" | "interval_days" | "repetitions" | "lapses" | "last_reviewed_at" | "fsrs_stability" | "fsrs_difficulty">,
  settings: SrsSettings = DEFAULT_SRS_SETTINGS,
  nowMs = Date.now()
): Record<string, string> {
  if (settings.scheduler === "fsrs") {
    const elapsed = computeElapsedDaysClient(card.last_reviewed_at, nowMs);
    return {
      "1": computeFsrsNextClient({ stability: card.fsrs_stability, difficulty: card.fsrs_difficulty, elapsed_days: elapsed, repetitions: card.repetitions, lapses: card.lapses, rating: 1, desired_retention: settings.desired_retention, nowMs }).label,
      "2": computeFsrsNextClient({ stability: card.fsrs_stability, difficulty: card.fsrs_difficulty, elapsed_days: elapsed, repetitions: card.repetitions, lapses: card.lapses, rating: 2, desired_retention: settings.desired_retention, nowMs }).label,
      "3": computeFsrsNextClient({ stability: card.fsrs_stability, difficulty: card.fsrs_difficulty, elapsed_days: elapsed, repetitions: card.repetitions, lapses: card.lapses, rating: 3, desired_retention: settings.desired_retention, nowMs }).label,
      "4": computeFsrsNextClient({ stability: card.fsrs_stability, difficulty: card.fsrs_difficulty, elapsed_days: elapsed, repetitions: card.repetitions, lapses: card.lapses, rating: 4, desired_retention: settings.desired_retention, nowMs }).label,
    };
  }
  const ef = Math.max(1.3, card.ease_factor || 2.5);
  const prev = Math.max(0, card.interval_days || 0);
  const reps = Math.max(0, card.repetitions || 0);
  const hard = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(prev + 1, Math.round(prev * 1.2));
  const good = reps === 0 ? 1 : reps === 1 ? 6 : Math.max(prev + 1, Math.round(prev * ef));
  const easy = reps === 0 ? 4 : reps === 1 ? 10 : Math.max(prev + 2, Math.round(prev * Math.min(3.2, ef + 0.15) * 1.3));
  return { "1": "10m", "2": `${hard}d`, "3": `${good}d`, "4": `${easy}d` };
}

// ── Client-Side Full-Text Library Search ──

function makeSnippet(text: string, tokens: string[], maxLen = 180): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  const lower = clean.toLowerCase();
  let start = 0;
  for (const t of tokens) {
    const idx = lower.indexOf(t);
    if (idx > 40) {
      start = Math.max(0, idx - 45);
      break;
    }
  }
  const slice = clean.slice(start, start + maxLen).trim();
  return `${start > 0 ? "…" : ""}${slice}${start + maxLen < clean.length ? "…" : ""}`;
}

function scoreMatch(title: string, body: string, queryLower: string, tokens: string[]): number {
  const tLow = title.toLowerCase();
  const bLow = body.toLowerCase();
  let score = 0;
  if (tLow.includes(queryLower)) score += 12;
  if (bLow.includes(queryLower)) score += 5;
  let matched = 0;
  for (const tok of tokens) {
    if (tLow.includes(tok)) {
      score += 4;
      matched += 1;
    } else if (bLow.includes(tok)) {
      score += 1.5;
      matched += 1;
    }
  }
  if (tokens.length > 0 && matched === 0) return 0;
  if (tokens.length > 1 && matched === tokens.length) score += 3;
  return score;
}

export interface SearchableUserState {
  cards?: SrsCard[];
  codex_notes?: CodexNoteItem[];
  saved_tutor_discussions?: SavedTutorDiscussion[];
  deepdive_dossiers?: DeepDiveDossier[];
}

export function searchEmbeddedLibrary(
  embedded: Record<string, any>,
  userState: SearchableUserState,
  query: string,
  opts?: { kind?: string; factory_id?: string; limit?: number }
): LibrarySearchResponse {
  const cleanQ = (query || "").trim();
  if (!cleanQ) {
    return { query: "", mode_used: "client-fts", total: 0, results: [] };
  }
  const qLow = cleanQ.toLowerCase();
  const tokens = qLow.split(/[^a-z0-9_]+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) {
    tokens.push(qLow);
  }
  const kindFilter = (opts?.kind || "").trim().toLowerCase();
  const factoryFilter = (opts?.factory_id || "").trim();
  const limit = Math.max(1, Math.min(40, opts?.limit ?? 12));

  const factoryNameMap = new Map<string, string>();
  const factories: any[] = Array.isArray(embedded?.factories) ? embedded.factories : [];
  for (const f of factories) {
    if (f?.id) factoryNameMap.set(f.id, f.name || f.id);
  }
  const fName = (fid: string) => factoryNameMap.get(fid) || fid;

  const hits: LibrarySearchHit[] = [];
  const pushHit = (
    docId: string,
    kind: string,
    fid: string,
    refId: string,
    title: string,
    body: string,
    tab: string
  ) => {
    if (kindFilter && kind !== kindFilter) return;
    if (factoryFilter && fid !== factoryFilter) return;
    const score = scoreMatch(title, body, qLow, tokens);
    if (score <= 0) return;
    hits.push({
      doc_id: docId,
      kind,
      factory_id: fid,
      factory_name: fName(fid),
      ref_id: refId,
      title,
      snippet: makeSnippet(body, tokens),
      score: Number(score.toFixed(3)),
      tab,
    });
  };

  // Search all embedded factory curricula (units, labs, glossary)
  for (const [key, val] of Object.entries(embedded || {})) {
    if (!val || typeof val !== "object" || key === "suite" || key === "factories" || key === "srs_cards") continue;
    const curr = (val as any).curriculum;
    if (curr && typeof curr === "object") {
      if (Array.isArray(curr.units)) {
        for (const u of curr.units) {
          const secText = Array.isArray(u.sections)
            ? u.sections.map((s: any) => `${s.heading || ""} ${s.body || ""} ${s.content || ""}`).join(" ")
            : "";
          const body = `${u.subtitle || ""} ${u.hook || ""} ${u.summary || ""} ${u.intuition || ""} ${secText}`;
          pushHit(`unit:${key}:${u.id || u.title}`, "codex", key, String(u.id || ""), String(u.title || `${fName(key)} Unit`), body, "codex");
        }
      }
      if (Array.isArray(curr.labs)) {
        for (const lab of curr.labs) {
          const body = `${lab.summary || ""} ${lab.subtitle || ""} ${lab.goal || ""} ${lab.description || ""}`;
          pushHit(`lab:${key}:${lab.id || lab.title}`, "lab", key, String(lab.id || ""), String(lab.title || `${fName(key)} Lab`), body, "labs");
        }
      }
      if (Array.isArray(curr.glossary)) {
        for (const g of curr.glossary) {
          const term = String(g.term || g.title || "");
          const def = String(g.definition || g.body || g.summary || "");
          if (term) pushHit(`glossary:${key}:${term}`, "glossary", key, term, term, def, "codex");
        }
      }
    }
    if (key === "deepdive" && Array.isArray((val as any).builtin_dossiers)) {
      for (const d of (val as any).builtin_dossiers) {
        const body = `${d.subtitle || ""} ${d.tagline || ""} ${JSON.stringify(d.depth_ladder || "")}`;
        pushHit(`deepdive:${d.id || d.title}`, "deepdive", "deepdive", String(d.id || ""), String(d.title || "Deep Dive"), body, "brief");
      }
    }
  }

  // User state: custom codex notes, saved Athena chats, custom deep dives, and SRS cards
  for (const n of userState.codex_notes || []) {
    pushHit(
      `note:${n.id}`,
      "note",
      n.factory_id,
      String(n.chapter_id || n.id),
      String(n.heading || "Codex Note"),
      String(n.body || ""),
      "codex"
    );
  }
  for (const d of userState.saved_tutor_discussions || []) {
    const body = `${d.topic || ""} ${d.summary_preview || ""} ${(d.messages || []).map((m) => m.content).join(" ")}`;
    pushHit(`discussion:${d.id}`, "discussion", d.factory_id, String(d.id), String(d.title || d.topic || "Athena Chat"), body, "atlas");
  }
  for (const c of userState.cards || []) {
    pushHit(
      `card:${c.id}`,
      "card",
      c.factory_id,
      c.id,
      String(c.topic || c.front).slice(0, 90),
      `${c.front || ""} ${c.back || ""} ${c.hint || ""}`,
      "drills"
    );
  }

  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return {
    query: cleanQ,
    mode_used: "client-fts",
    total: hits.length,
    results: hits.slice(0, limit),
  };
}

// ── Browser-Side BYOK Gemini Helpers ──

const BYOK_GEMINI_KEY_STORAGE = "cogworks_byok_gemini_key_v1";
export const BYOK_KEY_CHANGE_EVENT = "cogworks:byok-key-change";

export function getByokGeminiKey(): string {
  try {
    if (typeof window === "undefined" || !window.localStorage) return "";
    return (window.localStorage.getItem(BYOK_GEMINI_KEY_STORAGE) || "").trim();
  } catch {
    return "";
  }
}

export function hasByokGeminiKey(): boolean {
  return Boolean(getByokGeminiKey());
}

export function setByokGeminiKey(rawKey: string): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const cleaned = (rawKey || "").trim();
    if (!cleaned) window.localStorage.removeItem(BYOK_GEMINI_KEY_STORAGE);
    else window.localStorage.setItem(BYOK_GEMINI_KEY_STORAGE, cleaned);
    window.dispatchEvent(new Event(BYOK_KEY_CHANGE_EVENT));
  } catch {
    // ignore storage errors
  }
}

export async function testByokGeminiKey(
  apiKey: string,
  model: string
): Promise<{ ok: boolean; message: string }> {
  const key = (apiKey || "").trim();
  if (!key) {
    return { ok: false, message: "Paste a Gemini API key first." };
  }
  const targetModel = (model || "gemini-4-hydrogen").trim();
  try {
    const reply = await callGeminiBrowser({
      apiKey: key,
      model: targetModel,
      parts: [{ text: 'Reply with "OK".' }],
    });
    return {
      ok: true,
      message: reply ? `Connected to ${targetModel}` : `Connected to ${targetModel}`,
    };
  } catch (err) {
    return { ok: false, message: (err as Error).message || "Key test failed." };
  }
}

export function maskGeminiKey(rawKey: string): string {
  const cleaned = (rawKey || "").trim();
  if (!cleaned) return "";
  if (cleaned.length <= 8) return "••••";
  return `${cleaned.slice(0, 4)}…${cleaned.slice(-4)}`;
}

async function formatGeminiError(resp: Response): Promise<string> {
  let detail = `Gemini API error (HTTP ${resp.status})`;
  try {
    const json = await resp.json();
    const msg = json?.error?.message;
    if (msg) detail = String(msg);
  } catch {
    // ignore
  }
  if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
    return `Gemini key rejected: ${detail}`;
  }
  if (resp.status === 429) {
    return `Gemini rate limit reached: ${detail}`;
  }
  return detail;
}

export async function callGeminiBrowser(params: {
  apiKey: string;
  model: string;
  systemInstruction?: string;
  parts: Array<Record<string, any>>;
  responseMimeType?: string;
}): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:generateContent`;
  const body: Record<string, any> = {
    contents: [{ role: "user", parts: params.parts }],
  };
  if (params.systemInstruction) {
    body.system_instruction = { parts: [{ text: params.systemInstruction }] };
  }
  if (params.responseMimeType) {
    body.generationConfig = { responseMimeType: params.responseMimeType };
  }
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": params.apiKey,
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    throw new Error(await formatGeminiError(resp));
  }
  const data = await resp.json();
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts.map((p: any) => p?.text || "").join("").trim();
}

export async function streamGeminiBrowser(params: {
  apiKey: string;
  model: string;
  systemInstruction?: string;
  history?: TutorChatMessage[];
  userMessage: string;
  onDelta?: (delta: string) => void;
}): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:streamGenerateContent?alt=sse`;
  const contents: Array<Record<string, any>> = [];
  for (const m of (params.history || []).slice(-10)) {
    contents.push({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    });
  }
  contents.push({ role: "user", parts: [{ text: params.userMessage }] });

  const body: Record<string, any> = { contents };
  if (params.systemInstruction) {
    body.system_instruction = { parts: [{ text: params.systemInstruction }] };
  }

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": params.apiKey,
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok || !resp.body) {
    throw new Error(await formatGeminiError(resp));
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const jsonText = line.slice(5).trim();
      if (!jsonText || jsonText === "[DONE]") continue;
      try {
        const parsed = JSON.parse(jsonText);
        const parts = parsed?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          for (const p of parts) {
            if (typeof p?.text === "string" && p.text) {
              fullText += p.text;
              params.onDelta?.(p.text);
            }
          }
        }
      } catch {
        // ignore partial SSE JSON
      }
    }
  }
  return fullText;
}

export function parseAudioBriefingJson(raw: string, title: string): AudioBriefingTurn[] {
  try {
    const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned);
    const turns = Array.isArray(parsed) ? parsed : parsed?.turns;
    if (Array.isArray(turns) && turns.length > 0) {
      return turns
        .filter((t: any) => t && typeof t.text === "string" && t.text.trim())
        .slice(0, 10)
        .map((t: any, i: number) => ({
          speaker: t.speaker === "Athena" || (t.speaker !== "Host" && i % 2 === 1) ? "Athena" : "Host",
          text: t.text.trim(),
        }));
    }
  } catch {
    // fall through
  }
  return [
    { speaker: "Host", text: `Today we are unpacking ${title}. What is the core intuition?` },
    { speaker: "Athena", text: raw.trim() || `${title} connects simple local rules to big-picture patterns.` },
  ];
}

function stripJsonFence(raw: string): string {
  return (raw || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
}

export function parseCodexDeepDiveJson(
  raw: string,
  fallbackHeading: string
): { heading: string; body: string; callout_kind: string; callout_title: string; callout_body: string } {
  try {
    const parsed = JSON.parse(stripJsonFence(raw));
    if (parsed && typeof parsed === "object") {
      const body = String(parsed.body || "").trim();
      if (body) {
        return {
          heading: String(parsed.heading || fallbackHeading).trim() || fallbackHeading,
          body,
          callout_kind: String(parsed.callout_kind || "rule").trim() || "rule",
          callout_title: String(parsed.callout_title || "Key Takeaway").trim(),
          callout_body: String(parsed.callout_body || "").trim(),
        };
      }
    }
  } catch {
    // fall back to plain text body
  }
  return {
    heading: fallbackHeading,
    body: (raw || "").trim() || "No content returned from Gemini.",
    callout_kind: "rule",
    callout_title: "Key Takeaway",
    callout_body: "",
  };
}

export function parseConceptBridgeJson(
  raw: string,
  factoryA: string,
  factoryB: string
): Omit<ConceptBridgeSynthesis, "model_used"> {
  try {
    const parsed = JSON.parse(stripJsonFence(raw));
    if (parsed && typeof parsed === "object" && (parsed.shared_pattern || parsed.headline)) {
      return {
        headline: String(parsed.headline || `${factoryA} ↔ ${factoryB}`).trim(),
        shared_pattern: String(parsed.shared_pattern || "").trim(),
        shared_formula: String(parsed.shared_formula || "").trim(),
        in_a: String(parsed.in_a || "").trim(),
        in_b: String(parsed.in_b || "").trim(),
        mini_challenge: String(parsed.mini_challenge || "").trim(),
      };
    }
  } catch {
    // fall through
  }
  return {
    headline: `Cross-Domain Bridge: ${factoryA} & ${factoryB}`,
    shared_pattern: (raw || "").trim() || "Shared underlying structural invariant.",
    shared_formula: "",
    in_a: `Inspect how constraints shape outcomes inside ${factoryA}.`,
    in_b: `Compare those same dynamics inside ${factoryB}.`,
    mini_challenge: `What changes in ${factoryB} if you double the key bottleneck in ${factoryA}?`,
  };
}

export function parseRubricGradeJson(
  raw: string,
  rubricCriteria: string[],
  modelAnswer: string
): Omit<RubricGradeResult, "model_used"> {
  try {
    const parsed = JSON.parse(stripJsonFence(raw));
    if (parsed && typeof parsed === "object" && typeof parsed.score === "number") {
      const score = Math.max(0, Math.min(100, Math.round(parsed.score)));
      const criteriaScores: Array<{ criterion: string; met: boolean }> =
        Array.isArray(parsed.criteria_scores) && parsed.criteria_scores.length > 0
          ? parsed.criteria_scores.map((c: any) => ({
              criterion: String(c?.criterion || "").trim(),
              met: Boolean(c?.met),
            }))
          : rubricCriteria.map((criterion) => ({ criterion, met: score >= 70 }));
      return {
        score,
        verdict: String(parsed.verdict || (score >= 80 ? "Strong Mastery" : score >= 50 ? "Developing" : "Needs Deeper Mechanism")),
        criteria_scores: criteriaScores,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : criteriaScores.filter((c) => c.met).map((c) => c.criterion),
        gaps: Array.isArray(parsed.gaps) ? parsed.gaps.map(String) : criteriaScores.filter((c) => !c.met).map((c) => c.criterion),
        next_step: String(parsed.next_step || "Refine the weak point and compare against the model answer."),
        model_answer: String(parsed.model_answer || modelAnswer),
      };
    }
  } catch {
    // fall through
  }
  return {
    score: 70,
    verdict: "AI Feedback Ready",
    criteria_scores: rubricCriteria.map((criterion) => ({ criterion, met: true })),
    strengths: [],
    gaps: [],
    next_step: (raw || "").trim() || "Compare your explanation against the reference answer.",
    model_answer: modelAnswer,
  };
}

// ── Zero-Dependency PKZIP (Store / Method 0 + CRC-32) & Obsidian Vault Builder ──

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntryInput {
  path: string;
  content: string | Uint8Array;
}

export function buildZipUint8Array(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path.replace(/^\/+/, ""));
    const dataBytes = typeof entry.content === "string" ? encoder.encode(entry.content) : entry.content;
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // Store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5821, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5821, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);
    centralChunks.push(centralHeader);

    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralChunks.reduce((sum, ch) => sum + ch.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const ch of localChunks) {
    out.set(ch, cursor);
    cursor += ch.length;
  }
  for (const ch of centralChunks) {
    out.set(ch, cursor);
    cursor += ch.length;
  }
  out.set(eocd, cursor);
  return out;
}

function slugifyPath(raw: string): string {
  return (raw || "item")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "item";
}

export function buildObsidianVaultFiles(
  state: SearchableUserState & { lab_steps?: Record<string, boolean>; srs_settings?: SrsSettings },
  embedded: Record<string, any>
): ZipEntryInput[] {
  const exportedAt = new Date().toISOString();
  const files: ZipEntryInput[] = [];
  const notes = state.codex_notes || [];
  const discussions = state.saved_tutor_discussions || [];
  const cards = state.cards || [];
  const dossiers = state.deepdive_dossiers || [];

  files.push({
    path: "README.md",
    content: [
      "---",
      "source: CogWorks Curiosity Factory",
      `version: ${embedded?.suite?.version || "standalone"}`,
      `exported_at: ${exportedAt}`,
      "---",
      "",
      "# CogWorks Obsidian Vault",
      "",
      `- Codex Notes: ${notes.length}`,
      `- Athena Discussions: ${discussions.length}`,
      `- Flashcards: ${cards.length}`,
      `- Custom Deep Dives: ${dossiers.length}`,
      "",
      "Open this folder directly in Obsidian to browse your notes, `[[wikilinks]]`, and flashcards offline.",
      "",
    ].join("\n"),
  });

  for (const n of notes) {
    const filePath = `Codex Notes/${slugifyPath(n.factory_id)}-${slugifyPath(n.chapter_id || String(n.id))}-${n.id}.md`;
    files.push({
      path: filePath,
      content: [
        "---",
        `factory: ${n.factory_id}`,
        `chapter: ${n.chapter_id}`,
        `source_type: ${n.source_type}`,
        `updated_at: ${n.created_at || exportedAt}`,
        "---",
        "",
        `# ${n.heading || "Codex Note"}`,
        "",
        `Related studio: [[${n.factory_id}]]`,
        "",
        n.body || "",
        "",
      ].join("\n"),
    });
  }

  for (const d of discussions) {
    const filePath = `Athena Discussions/${d.id}-${slugifyPath(d.title || d.topic)}.md`;
    const body = (d.messages || [])
      .map((m) => `### ${m.role === "assistant" ? "Athena" : "You"}\n\n${m.content}`)
      .join("\n\n---\n\n");
    files.push({
      path: filePath,
      content: [
        "---",
        `factory: ${d.factory_id}`,
        `topic: "${(d.topic || "").replace(/"/g, "'")}"`,
        `updated_at: ${d.updated_at || exportedAt}`,
        "---",
        "",
        `# ${d.title || d.topic || "Athena Discussion"}`,
        "",
        `Studio: [[${d.factory_id}]]`,
        "",
        body,
        "",
      ].join("\n"),
    });
  }

  const byFactory = new Map<string, SrsCard[]>();
  for (const c of cards) {
    const list = byFactory.get(c.factory_id) || [];
    list.push(c);
    byFactory.set(c.factory_id, list);
  }
  for (const [fid, list] of byFactory.entries()) {
    const lines = [
      "---",
      `factory: ${fid}`,
      `cards: ${list.length}`,
      "---",
      "",
      `# Flashcards — ${fid}`,
      "",
      `Studio: [[${fid}]]`,
      "",
    ];
    for (const c of list) {
      lines.push(`## ${c.topic || c.id}`);
      lines.push(`- **Q:** ${c.front}`);
      lines.push(`- **A:** ${c.back}`);
      if (c.hint) lines.push(`- **Hint:** ${c.hint}`);
      if (c.formula_or_smiles) lines.push(`- **Formula/SMILES:** \`${c.formula_or_smiles}\``);
      lines.push(`- **State:** ${c.state} · reps ${c.repetitions} · interval ${c.interval_days}d`);
      lines.push("");
    }
    files.push({ path: `Flashcards/${slugifyPath(fid)}.md`, content: lines.join("\n") });
  }

  for (const d of dossiers) {
    files.push({
      path: `Deep Dives/${slugifyPath(d.slug || d.title)}.md`,
      content: [
        "---",
        `slug: ${d.slug}`,
        `status: custom`,
        "---",
        "",
        `# ${d.title}`,
        "",
        d.subtitle ? `*${d.subtitle}*\n` : "",
        d.tagline || "",
        "",
      ].join("\n"),
    });
  }

  files.push({
    path: "Progress.json",
    content: JSON.stringify(
      {
        exported_at: exportedAt,
        srs_settings: state.srs_settings || DEFAULT_SRS_SETTINGS,
        completed_lab_steps: state.lab_steps || {},
        card_count: cards.length,
        codex_note_count: notes.length,
        discussion_count: discussions.length,
      },
      null,
      2
    ),
  });

  return files;
}
