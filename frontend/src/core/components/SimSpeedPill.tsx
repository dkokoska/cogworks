import { useLearningMode, type SimSpeed } from "../LearningModeContext";

const SPEEDS: SimSpeed[] = [0.25, 0.5, 1];

export function SimSpeedPill() {
  const { simSpeed, setSimSpeed } = useLearningMode();

  return (
    <div
      className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]"
      title="Simulation animation speed"
    >
      {SPEEDS.map((spd) => (
        <button
          key={spd}
          type="button"
          onClick={() => setSimSpeed(spd)}
          className={`rounded-lg px-2 py-1 font-semibold transition ${
            simSpeed === spd
              ? "bg-sky-500/25 text-sky-200 border border-sky-500/40"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          }`}
        >
          {spd}x
        </button>
      ))}
    </div>
  );
}
