import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";

const JUST_RATIOS = [
  { semi: 0, name: "Unison", ratioStr: "1:1", ratio: 1 },
  { semi: 3, name: "Minor 3rd", ratioStr: "6:5", ratio: 6 / 5 },
  { semi: 4, name: "Major 3rd", ratioStr: "5:4", ratio: 5 / 4 },
  { semi: 5, name: "Perfect 4th", ratioStr: "4:3", ratio: 4 / 3 },
  { semi: 6, name: "Tritone", ratioStr: "45:32", ratio: 45 / 32 },
  { semi: 7, name: "Perfect 5th", ratioStr: "3:2", ratio: 3 / 2 },
  { semi: 10, name: "Minor 7th", ratioStr: "9:5", ratio: 9 / 5 },
  { semi: 12, name: "Octave", ratioStr: "2:1", ratio: 2 },
];

const CHORDS = [
  { id: "major", label: "Major (0-4-7)", semis: [0, 4, 7], note: "Balanced bright 4:5:6 triad core" },
  { id: "minor", label: "Minor (0-3-7)", semis: [0, 3, 7], note: "Reflective color via lowered m3" },
  { id: "dom7", label: "Dominant 7th (0-4-7-10)", semis: [0, 4, 7, 10], note: "Urgent tritone between 3rd and b7th" },
  { id: "maj7", label: "Major 7th (0-4-7-11)", semis: [0, 4, 7, 11], note: "Lush open jazz voicing" },
  { id: "sus4", label: "Suspended 4th (0-5-7)", semis: [0, 5, 7], note: "Neutral open float delaying 3rd reveal" },
] as const;

export function IntervalChordLab({
  initialSemitones = 4,
  initialChordId = "major",
}: {
  initialSemitones?: number;
  initialChordId?: string;
}) {
  const [semis, setSemis] = useState(initialSemitones);
  const [chordId, setChordId] = useState(initialChordId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseHz = 261.63; // C4

  useEffect(() => {
    setSemis(initialSemitones);
  }, [initialSemitones]);

  useEffect(() => {
    setChordId(initialChordId);
  }, [initialChordId]);

  const stats = useMemo(() => {
    const entry = JUST_RATIOS.find((r) => r.semi === semis) || JUST_RATIOS[2];
    const etRatio = Math.pow(2, entry.semi / 12);
    const fJust = baseHz * entry.ratio;
    const fEt = baseHz * etRatio;
    const centsErr = 1200 * Math.log2(etRatio / entry.ratio);
    const beatHz = Math.abs(fEt - fJust);
    return { entry, fJust, fEt, centsErr, beatHz };
  }, [semis]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 580;
    const H = 180;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#ec4899";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const beat = Math.max(0.4, stats.beatHz);
    for (let x = 0; x < W; x++) {
      const t = (x / W) * 1.2;
      const env = Math.cos(Math.PI * beat * t);
      const val = env * Math.sin(2 * Math.PI * 18 * t);
      const y = H / 2 - val * (H * 0.36);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(`Acoustic Beating Envelope (~${stats.beatHz.toFixed(2)} Hz wobble)`, 12, 18);
  }, [stats.beatHz]);

  const playNotes = (ratios: number[]) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.03);
      master.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.15);
      master.connect(ctx.destination);
      ratios.forEach((r) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = baseHz * r;
        osc.connect(master);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      });
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1300);
    } catch {
      // safe no-op
    }
  };

  const activeChord = CHORDS.find((c) => c.id === chordId) || CHORDS[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-music-chord-lab="true">
      <div className="rounded-2xl border border-pink-500/30 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-white">Just Intonation vs. 12-TET Comparison</div>
            <div className="text-[11px] text-slate-400">Compare exact harmonic ratios against piano equal temperament</div>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => playNotes([1, stats.entry.ratio])}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Play Pure {stats.entry.ratioStr}
            </button>
            <button
              type="button"
              onClick={() => playNotes([1, Math.pow(2, stats.entry.semi / 12)])}
              className="inline-flex items-center gap-1 rounded-xl border border-pink-500/45 bg-pink-500/15 px-3 py-1.5 text-xs font-bold text-pink-200"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Play 12-TET
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {JUST_RATIOS.map((r) => (
            <button
              key={r.semi}
              type="button"
              onClick={() => setSemis(r.semi)}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                semis === r.semi ? "border-pink-400 bg-pink-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              {r.name} ({r.ratioStr})
            </button>
          ))}
        </div>

        <canvas ref={canvasRef} width={580} height={180} className="w-full rounded-xl border border-slate-800" />

        <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Just Frequency</div>
            <div className="font-bold text-emerald-300">{stats.fJust.toFixed(2)} Hz</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">12-TET Error</div>
            <div className="font-bold text-pink-300" data-music-cents="true">
              {stats.centsErr >= 0 ? `+${stats.centsErr.toFixed(2)}` : stats.centsErr.toFixed(2)} cents
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Beat Rate</div>
            <div className="font-bold text-amber-300">{stats.beatHz.toFixed(2)} Hz</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-violet-500/30 bg-slate-900/80 p-4 lg:col-span-5 space-y-3">
        <div className="text-sm font-bold text-white">Triad &amp; 7th Chord Tension Auditioner</div>
        <div className="space-y-2">
          {CHORDS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setChordId(ch.id);
                playNotes(ch.semis.map((s) => Math.pow(2, s / 12)));
              }}
              className={`block w-full rounded-xl border p-3 text-left transition ${
                chordId === ch.id
                  ? "border-violet-400 bg-violet-500/20 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{ch.label}</span>
                <Volume2 className="h-3.5 w-3.5 text-violet-300" />
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">{ch.note}</div>
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs text-slate-300">
          <strong>Selected ({activeChord.label}):</strong> Semitones [{activeChord.semis.join(", ")}] — {activeChord.note}.
        </div>
      </div>
    </div>
  );
}
