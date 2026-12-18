export type TabTone = "cyan" | "purple" | "rose" | "emerald" | "amber" | "indigo" | "teal";

const ACTIVE_FOLDER_TONES: Record<TabTone, string> = {
  cyan: "border-b-cyan-400 text-cyan-300",
  purple: "border-b-purple-400 text-purple-200",
  rose: "border-b-rose-400 text-rose-200",
  emerald: "border-b-emerald-400 text-emerald-200",
  amber: "border-b-amber-400 text-amber-200",
  indigo: "border-b-indigo-400 text-white",
  teal: "border-b-teal-400 text-teal-200",
};

const ACTIVE_SUB_TONES: Record<TabTone, string> = {
  cyan: "bg-cyan-500/15 border-cyan-500/45 text-cyan-100",
  purple: "bg-purple-500/18 border-purple-500/45 text-purple-100",
  rose: "bg-rose-500/18 border-rose-500/45 text-rose-100",
  emerald: "bg-emerald-500/18 border-emerald-500/45 text-emerald-100",
  amber: "bg-amber-500/18 border-amber-500/45 text-amber-100",
  indigo: "bg-indigo-500/18 border-indigo-500/45 text-indigo-100",
  teal: "bg-teal-500/18 border-teal-500/45 text-teal-100",
};

export function folderTabClass(
  active: boolean,
  tone: TabTone = "cyan",
  size: "default" | "lg" = "default"
): string {
  const sizing =
    size === "lg"
      ? "gap-2.5 px-4 py-2.5 text-[15px] tracking-tight"
      : "gap-2 px-3.5 py-2.5 text-[12.5px]";
  const weight = active
    ? size === "lg"
      ? "font-bold"
      : "font-semibold"
    : size === "lg"
    ? "font-semibold text-slate-300"
    : "font-medium text-slate-400";

  return `relative inline-flex items-center ${sizing} rounded-t-xl whitespace-nowrap shrink-0 -mb-px border-t border-x border-b-2 transition focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/70 ${
    active
      ? `bg-[#141c2f] ${weight} border-t-slate-700/80 border-x-slate-700/80 ${ACTIVE_FOLDER_TONES[tone]} shadow-sm`
      : `bg-transparent ${weight} border-t-transparent border-x-transparent border-b-transparent hover:text-slate-100 hover:bg-slate-900/45`
  }`;
}

export function subTabClass(active: boolean, tone: TabTone = "cyan"): string {
  return `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 border transition focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/70 ${
    active
      ? `font-semibold shadow-sm ${ACTIVE_SUB_TONES[tone]}`
      : "bg-transparent border-transparent text-slate-400 font-medium hover:text-slate-100 hover:bg-slate-800/50"
  }`;
}
