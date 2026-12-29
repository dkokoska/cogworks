import { SCOOP_FOCUS_STORAGE_KEY } from "../inkwell/components/SendToScoopButton";

export type ScoopTab = "newsroom" | "inkwell" | "coach";

export const VALID_TABS: ScoopTab[] = ["newsroom", "inkwell", "coach"];

export const TAB_LABELS: Record<ScoopTab, string> = {
  newsroom: "Newsroom & Layout",
  inkwell: "Inkwell Essay Pool",
  coach: "Editorial Coach",
};

export function consumeScoopFocusTarget(): { issueId?: number; storyId?: number | null } | null {
  try {
    const raw = window.sessionStorage.getItem(SCOOP_FOCUS_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(SCOOP_FOCUS_STORAGE_KEY);
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.issueId === "number") {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}
