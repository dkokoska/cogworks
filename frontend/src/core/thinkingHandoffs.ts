export const PENDING_DECISION_DRAFT_KEY = "cogworks_pending_decision_draft_v1";
export const PENDING_SYSTHINK_RIPPLE_KEY = "cogworks_pending_systhink_ripple_v1";
export const PENDING_FEYNMAN_TOPIC_KEY = "cogworks_pending_feynman_topic_v1";

export interface PendingDecisionDraft {
  title: string;
  proposed_action: string;
  context_text: string;
  case_type?: string;
}

export interface PendingSysthinkRipple {
  action: string;
  domain?: string;
  source_label?: string;
}

export type LaunchFactoryFn = (
  factoryId: string,
  startTour?: boolean,
  initialTab?: string,
  initialDemo?: string
) => void;

export function handoffToDecisionForge(
  draft: PendingDecisionDraft,
  launchFactory?: LaunchFactoryFn
): void {
  try {
    window.sessionStorage.setItem(PENDING_DECISION_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage limits
  }
  if (launchFactory) {
    launchFactory("decision", false, "forge");
  } else {
    window.location.hash = "#/factory/decision?tab=forge";
  }
}

export function consumePendingDecisionDraft(): PendingDecisionDraft | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_DECISION_DRAFT_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_DECISION_DRAFT_KEY);
    const parsed = JSON.parse(raw) as PendingDecisionDraft;
    if (parsed && typeof parsed.title === "string") return parsed;
  } catch {
    // ignore parse/storage errors
  }
  return null;
}

export function handoffToSysthinkRipples(
  payload: PendingSysthinkRipple,
  launchFactory?: LaunchFactoryFn
): void {
  try {
    window.sessionStorage.setItem(PENDING_SYSTHINK_RIPPLE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage limits
  }
  if (launchFactory) {
    launchFactory("systhink", false, "ripples-lab");
  } else {
    window.location.hash = "#/factory/systhink?tab=ripples-lab";
  }
}

export function consumePendingSysthinkRipple(): PendingSysthinkRipple | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_SYSTHINK_RIPPLE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_SYSTHINK_RIPPLE_KEY);
    const parsed = JSON.parse(raw) as PendingSysthinkRipple;
    if (parsed && typeof parsed.action === "string") return parsed;
  } catch {
    // ignore parse/storage errors
  }
  return null;
}

export function handoffToFeynman(
  conceptTitle: string,
  sourceFactoryId = "systhink",
  launchFactory?: LaunchFactoryFn
): void {
  try {
    window.sessionStorage.setItem(
      PENDING_FEYNMAN_TOPIC_KEY,
      JSON.stringify({ concept_title: conceptTitle, source_factory_id: sourceFactoryId })
    );
  } catch {
    // ignore storage limits
  }
  if (launchFactory) {
    launchFactory("feynman", false, "teach");
  } else {
    window.location.hash = "#/factory/feynman?tab=teach";
  }
}
