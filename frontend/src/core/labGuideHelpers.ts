export interface LabStepActionTarget {
  tab?: string;
  unitId?: string;
  codexUnitId?: string;
  labId?: string;
  atlasSection?: string;
  tutorTopic?: string;
  tutorPrompt?: string;
  [key: string]: unknown;
}

export interface LabGuideStepLike {
  id: string;
  action?: LabStepActionTarget;
}

export interface LabGuideLike {
  id: string;
  unit_id: string;
  steps: LabGuideStepLike[];
}

export function getLabStepActionMeta(
  action: LabStepActionTarget | undefined,
  tabs: { id: string; label: string }[]
): { label: string; tabId?: string } {
  const tabId = action?.tab;
  if (!tabId) {
    return { label: "Jump to Step" };
  }
  if (tabId === "codex") return { label: "Open Codex", tabId };
  if (tabId === "drills") return { label: "Open Proving Grounds", tabId };
  if (tabId === "atlas") return { label: "Open Atlas & Coach", tabId };
  if (tabId === "overview") return { label: "Open Explore Map", tabId };

  const matched = tabs.find((t) => t.id === tabId);
  if (matched) {
    return { label: `Open ${matched.label}`, tabId };
  }
  return { label: "Open Play Lab", tabId };
}

export function findFirstIncompleteStepIndex(
  steps: { id: string }[],
  completedSteps: Record<string, boolean>
): number {
  if (!steps.length) return 0;
  const idx = steps.findIndex((s) => !completedSteps[s.id]);
  return idx >= 0 ? idx : 0;
}

export function findLabForContext(
  labs: LabGuideLike[],
  opts?: { labId?: string; unitId?: string; activeTab?: string }
): string {
  if (!labs.length) return "";
  if (opts?.labId) {
    const byId = labs.find((l) => l.id === opts.labId);
    if (byId) return byId.id;
  }
  if (opts?.unitId) {
    const byUnit = labs.find((l) => l.unit_id === opts.unitId);
    if (byUnit) return byUnit.id;
  }
  if (opts?.activeTab) {
    const byTab = labs.find((l) => l.steps.some((s) => s.action?.tab === opts.activeTab));
    if (byTab) return byTab.id;
  }
  return labs[0].id;
}
