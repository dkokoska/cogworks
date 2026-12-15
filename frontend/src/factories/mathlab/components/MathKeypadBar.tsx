import { ChevronDown, ChevronUp, Delete, SlidersHorizontal, X } from "lucide-react";

interface MathKeypadBarProps {
  expanded: boolean;
  onToggleExpand: () => void;
  onInsert: (token: string, cursorBackOffset?: number) => void;
  onBackspace: () => void;
  onClear: () => void;
}

interface QuickKey {
  label: string;
  token: string;
  backOffset?: number;
  title?: string;
}

const COMPACT_KEYS: QuickKey[] = [
  { label: "x", token: "x" },
  { label: "y", token: "y" },
  { label: "=", token: " = " },
  { label: "(", token: "(", title: "Open parenthesis" },
  { label: ")", token: ")", title: "Close parenthesis" },
  { label: "x²", token: "^2", title: "Square" },
  { label: "^", token: "^", title: "Exponent" },
  { label: "√", token: "sqrt()", backOffset: 1, title: "Square root" },
  { label: "π", token: "pi", title: "Pi (3.14159...)" },
  { label: "e", token: "e", title: "Euler's number e" },
  { label: "sin", token: "sin()", backOffset: 1, title: "Sine function" },
];

const FUNCTION_KEYS: QuickKey[] = [
  { label: "sin(x)", token: "sin()", backOffset: 1 },
  { label: "cos(x)", token: "cos()", backOffset: 1 },
  { label: "tan(x)", token: "tan()", backOffset: 1 },
  { label: "ln(x)", token: "ln()", backOffset: 1 },
  { label: "log(x)", token: "log()", backOffset: 1 },
  { label: "eˣ", token: "exp()", backOffset: 1 },
  { label: "|x|", token: "abs()", backOffset: 1 },
  { label: "√()", token: "sqrt()", backOffset: 1 },
  { label: "d/dx", token: "d/dx()", backOffset: 1, title: "Differentiate wrt x" },
  { label: "∫ dx", token: "integrate(, x)", backOffset: 4, title: "Antiderivative wrt x" },
];

const NUMPAD_KEYS: QuickKey[] = [
  { label: "7", token: "7" },
  { label: "8", token: "8" },
  { label: "9", token: "9" },
  { label: "÷", token: " / " },
  { label: "4", token: "4" },
  { label: "5", token: "5" },
  { label: "6", token: "6" },
  { label: "×", token: "*" },
  { label: "1", token: "1" },
  { label: "2", token: "2" },
  { label: "3", token: "3" },
  { label: "−", token: " - " },
  { label: "0", token: "0" },
  { label: ".", token: "." },
  { label: "+", token: " + " },
  { label: "xⁿ", token: "^()", backOffset: 1 },
];

const PARAM_KEYS: QuickKey[] = [
  { label: "a", token: "a", title: "Insert parameter slider a" },
  { label: "b", token: "b", title: "Insert parameter slider b" },
  { label: "k", token: "k", title: "Insert parameter slider k" },
  { label: "m", token: "m", title: "Insert parameter slider m" },
];

export function MathKeypadBar({
  expanded,
  onToggleExpand,
  onInsert,
  onBackspace,
  onClear,
}: MathKeypadBarProps) {
  const preventBlur = (e: React.MouseEvent | React.TouchEvent) => {
    // Keep cursor focus inside the active formula input while tapping keys
    if (e.type === "mousedown") e.preventDefault();
  };

  return (
    <div className="space-y-2 pt-1" data-mathlab-keypad="true">
      {/* Compact 1-row quick symbol bar (always accessible, touch-sized) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {COMPACT_KEYS.map((k) => (
            <button
              key={k.label}
              type="button"
              title={k.title}
              onMouseDown={preventBlur}
              onClick={() => onInsert(k.token, k.backOffset)}
              className="touch-manipulation min-h-[44px] min-w-[42px] rounded-xl border border-slate-700/90 bg-slate-950/90 px-2.5 font-mono text-sm font-semibold text-slate-100 hover:border-cyan-400/60 hover:bg-slate-900 active:scale-95 transition"
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title="Backspace"
            aria-label="Backspace"
            onMouseDown={preventBlur}
            onClick={onBackspace}
            className="touch-manipulation inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-slate-300 hover:border-amber-400/60 hover:text-amber-200 active:scale-95 transition"
          >
            <Delete className="h-4 w-4" />
          </button>
          <button
            type="button"
            onMouseDown={preventBlur}
            onClick={onToggleExpand}
            data-mathlab-keypad-toggle="true"
            className={`touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
              expanded
                ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-100"
                : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
            }`}
          >
            <span>{expanded ? "Hide Keys" : "Keypad"}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable tablet keypad (functions, calculus templates, numpad, slider vars) */}
      {expanded && (
        <div
          className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 grid grid-cols-1 gap-3 md:grid-cols-12"
          data-mathlab-keypad-expanded="true"
        >
          <div className="space-y-2 md:col-span-7">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Functions &amp; Calculus Templates
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {FUNCTION_KEYS.map((k) => (
                <button
                  key={k.label}
                  type="button"
                  title={k.title}
                  onMouseDown={preventBlur}
                  onClick={() => onInsert(k.token, k.backOffset)}
                  className="touch-manipulation min-h-[44px] rounded-xl border border-slate-800 bg-slate-900/90 px-2 font-mono text-xs font-semibold text-cyan-100 hover:border-cyan-400/60 hover:bg-slate-800 active:scale-95 transition"
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-violet-300 mr-1">
                  <SlidersHorizontal className="h-3 w-3" />
                  Slider Params:
                </span>
                {PARAM_KEYS.map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    title={k.title}
                    onMouseDown={preventBlur}
                    onClick={() => onInsert(k.token)}
                    className="touch-manipulation min-h-[40px] min-w-[40px] rounded-lg border border-violet-500/35 bg-violet-500/10 px-2.5 font-mono text-xs font-bold text-violet-200 hover:bg-violet-500/25 active:scale-95 transition"
                  >
                    {k.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={onClear}
                className="touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
              >
                <X className="h-3.5 w-3.5" />
                Clear Field
              </button>
            </div>
          </div>

          <div className="space-y-2 md:col-span-5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Number &amp; Operator Pad</div>
            <div className="grid grid-cols-4 gap-1.5">
              {NUMPAD_KEYS.map((k) => (
                <button
                  key={k.label}
                  type="button"
                  onMouseDown={preventBlur}
                  onClick={() => onInsert(k.token, k.backOffset)}
                  className={`touch-manipulation min-h-[44px] rounded-xl border font-mono text-sm font-bold active:scale-95 transition ${
                    /[0-9.]/.test(k.label)
                      ? "border-slate-800 bg-slate-900 text-white hover:border-slate-600"
                      : "border-indigo-500/35 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/25"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
