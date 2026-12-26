export interface WikiLinkSegment {
  type: "text" | "wikilink";
  value: string;
  target?: string;
  label?: string;
}

/**
 * Encode a shareable lab snapshot URL hash preserving studio, tab, and optional scalar parameters.
 */
export function encodeLabStateUrl(
  factoryId: string,
  tab: string,
  params?: Record<string, string | number | boolean>
): string {
  const sp = new URLSearchParams();
  if (tab) sp.set("tab", tab);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && String(v) !== "") {
        sp.set(k, String(v));
      }
    }
  }
  const qs = sp.toString();
  return `#/factory/${encodeURIComponent(factoryId)}${qs ? `?${qs}` : ""}`;
}

/**
 * Decode query parameters from a URL hash or search string.
 */
export function decodeLabStateParams(hashOrSearch: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!hashOrSearch) return out;
  const qIdx = hashOrSearch.indexOf("?");
  const raw = qIdx >= 0 ? hashOrSearch.slice(qIdx + 1) : hashOrSearch.replace(/^\?/, "");
  const sp = new URLSearchParams(raw);
  sp.forEach((v, k) => {
    out[k] = v;
  });
  return out;
}

/**
 * Parse Obsidian-style [[Target]] and [[Target|Display Label]] wikilinks inside prose.
 */
export function parseWikiLinks(text: string): WikiLinkSegment[] {
  if (!text) return [];
  const segs: WikiLinkSegment[] = [];
  const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      segs.push({ type: "text", value: text.slice(last, m.index) });
    }
    const target = m[1].trim();
    const label = (m[2] || target).trim();
    segs.push({ type: "wikilink", value: m[0], target, label });
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    segs.push({ type: "text", value: text.slice(last) });
  }
  return segs;
}

/**
 * Resolve a wikilink target string to a CogWorks factory ID (exact ID first, then name match).
 */
export function resolveWikiTargetFactoryId(
  target: string,
  factories: { id: string; name: string }[]
): string | null {
  const clean = (target || "").trim().toLowerCase();
  if (!clean) return null;
  const exact = factories.find((f) => f.id.toLowerCase() === clean);
  if (exact) return exact.id;
  const exactName = factories.find((f) => f.name.toLowerCase() === clean);
  if (exactName) return exactName.id;
  const partial = factories.find((f) => f.name.toLowerCase().includes(clean));
  return partial ? partial.id : null;
}
