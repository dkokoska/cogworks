export type CodexSourceEntry = {
  factoryId: string;
  chapters: { id: string; unitId?: string; chapterNum: number; title: string }[];
};

let cachedCodexSourcesPromise: Promise<CodexSourceEntry[]> | null = null;
export function loadCodexSources(): Promise<CodexSourceEntry[]> {
  if (!cachedCodexSourcesPromise) {
    cachedCodexSourcesPromise = import("../loreRegistry").then((m) => m.ALL_CODEX_SOURCES);
  }
  return cachedCodexSourcesPromise;
}

export function parseTimestampInput(raw: string): number {
  const text = raw.trim().toLowerCase();
  if (!text) return 0;
  if (text.includes(":")) {
    const parts = text.split(":").map((p) => Number.parseInt(p, 10) || 0);
    if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1]);
    if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  const n = Number.parseInt(text.replace(/s$/, ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function fmtSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function parseYoutubePreview(raw: string): { id: string; start: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return { id: trimmed, start: 0 };
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (!match) return null;
  let start = 0;
  const tMatch = trimmed.match(/[?&#](?:t|start)=([0-9hms]+)/i);
  if (tMatch) {
    const val = tMatch[1].toLowerCase();
    if (/^\d+$/.test(val)) start = Number.parseInt(val, 10);
    else {
      const hm = val.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
      if (hm) {
        start = (Number(hm[1] || 0) * 3600) + (Number(hm[2] || 0) * 60) + Number(hm[3] || 0);
      }
    }
  }
  return { id: match[1], start };
}
