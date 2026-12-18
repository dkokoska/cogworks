import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Volume2, VolumeX } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SignalsCurriculum, SignalsZPlaneResult } from "../../../core/types";
import { computeBiquadFromPoleZero, computeImpulseResponse, evaluateBodeResponse } from "../signalsMath";

interface ZPlaneFilterLabProps {
  presets: SignalsCurriculum["filter_presets"];
  initialPreset?: string;
}

export function ZPlaneFilterLab({
  presets,
  initialPreset = "notch_60hz",
}: ZPlaneFilterLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [poleR, setPoleR] = useState<number>(0.86);
  const [poleAngleDeg, setPoleAngleDeg] = useState<number>(55);
  const [zeroR, setZeroR] = useState<number>(1.0);
  const [zeroAngleDeg, setZeroAngleDeg] = useState<number>(55);
  const [dragging, setDragging] = useState<"pole" | "zero" | null>(null);
  const [auditionOn, setAuditionOn] = useState<boolean>(false);
  const [backendEval, setBackendEval] = useState<SignalsZPlaneResult | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const srcRef = useRef<AudioBufferSourceNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setPoleR(p.pole_r);
        setPoleAngleDeg(p.pole_angle_deg);
        setZeroR(p.zero_r);
        setZeroAngleDeg(p.zero_angle_deg);
      }
    },
    [presets]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  const coeffs = useMemo(
    () => computeBiquadFromPoleZero(poleR, poleAngleDeg, zeroR, zeroAngleDeg, 1),
    [poleR, poleAngleDeg, zeroR, zeroAngleDeg]
  );
  const impulse = useMemo(() => computeImpulseResponse(coeffs, 32), [coeffs]);
  const bode = useMemo(() => evaluateBodeResponse(coeffs, 90), [coeffs]);

  const stopAudition = useCallback(() => {
    try {
      srcRef.current?.stop();
    } catch {
      // ignore
    }
    srcRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    filterRef.current = null;
    setAuditionOn(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudition();
    };
  }, [stopAudition]);

  // Keep live WebAudio filter synced safely when BIBO stable
  useEffect(() => {
    if (!auditionOn || !audioCtxRef.current || !filterRef.current) return;
    const f = filterRef.current;
    const ctx = audioCtxRef.current;
    const normFreq = Math.max(120, Math.min(4800, (poleAngleDeg / 180) * 4000));
    const qVal = Math.max(0.6, Math.min(18, 0.7 / Math.max(0.04, 1 - Math.min(0.96, poleR))));
    if (zeroR >= 0.92 && Math.abs(zeroAngleDeg - poleAngleDeg) <= 18) {
      f.type = "notch";
      f.frequency.setTargetAtTime(Math.max(120, Math.min(4800, (zeroAngleDeg / 180) * 4000)), ctx.currentTime, 0.02);
      f.Q.setTargetAtTime(qVal, ctx.currentTime, 0.02);
    } else if (zeroAngleDeg >= 145) {
      f.type = "lowpass";
      f.frequency.setTargetAtTime(normFreq, ctx.currentTime, 0.02);
      f.Q.setTargetAtTime(qVal * 0.5, ctx.currentTime, 0.02);
    } else if (zeroAngleDeg <= 35) {
      f.type = "highpass";
      f.frequency.setTargetAtTime(normFreq, ctx.currentTime, 0.02);
      f.Q.setTargetAtTime(qVal * 0.5, ctx.currentTime, 0.02);
    } else {
      f.type = "bandpass";
      f.frequency.setTargetAtTime(normFreq, ctx.currentTime, 0.02);
      f.Q.setTargetAtTime(qVal, ctx.currentTime, 0.02);
    }
  }, [auditionOn, poleR, poleAngleDeg, zeroR, zeroAngleDeg]);

  const toggleAudition = () => {
    if (auditionOn) {
      stopAudition();
      return;
    }
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = new AudioCtor();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * 0.3;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const biquad = ctx.createBiquadFilter();
    biquad.type = "bandpass";
    biquad.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;

    src.connect(biquad);
    biquad.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    audioCtxRef.current = ctx;
    srcRef.current = src;
    filterRef.current = biquad;
    setAuditionOn(true);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSignalsZPlane({
        pole_r: poleR,
        pole_angle_deg: poleAngleDeg,
        zero_r: zeroR,
        zero_angle_deg: zeroAngleDeg,
        gain: 1.0,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [poleR, poleAngleDeg, zeroR, zeroAngleDeg]);

  const cx = 140;
  const cy = 140;
  const unitPx = 95;

  const toCoords = (r: number, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * unitPx * Math.cos(rad),
      yTop: cy - r * unitPx * Math.sin(rad),
      yBot: cy + r * unitPx * Math.sin(rad),
    };
  };

  const poleCoords = toCoords(poleR, poleAngleDeg);
  const zeroCoords = toCoords(zeroR, zeroAngleDeg);

  const updateFromPointer = (clientX: number, clientY: number, kind: "pole" | "zero") => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 280;
    const sy = ((clientY - rect.top) / rect.height) * 280;
    const dx = (sx - cx) / unitPx;
    const dy = (cy - sy) / unitPx;
    const r = Math.min(kind === "pole" ? 1.12 : 1.2, Math.max(0.05, Math.hypot(dx, dy)));
    const deg = Math.max(0, Math.min(180, (Math.atan2(Math.abs(dy), dx) * 180) / Math.PI));
    setPresetId("custom");
    if (kind === "pole") {
      setPoleR(Number(r.toFixed(3)));
      setPoleAngleDeg(Number(deg.toFixed(1)));
    } else {
      setZeroR(Number(r.toFixed(3)));
      setZeroAngleDeg(Number(deg.toFixed(1)));
    }
  };

  const bodePath = bode
    .map((pt, i) => {
      const x = (pt.deg / 180) * 320;
      const y = 90 - ((Math.max(-45, Math.min(25, pt.db)) + 45) / 70) * 76;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Z-Plane Pole–Zero Filter Sculptor
          </div>
          <h2 className="text-base font-bold text-white">
            Drag Conjugate Poles (×) &amp; Zeros (○) Along the Unit Circle |z| = 1
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleAudition}
          className={`min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-4 py-1.5 text-xs font-semibold transition ${
            auditionOn
              ? "border-purple-400/60 bg-purple-500/25 text-purple-100"
              : "border-slate-700 bg-slate-950 text-slate-200 hover:border-purple-500/40 hover:text-white"
          }`}
        >
          {auditionOn ? <Volume2 className="h-4 w-4 text-purple-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          {auditionOn ? "Filtered Noise ON (Mute)" : "Audition Filter (Muted)"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Draggable Complex Z-Plane */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-purple-300">Complex Z-Plane</span>
            <span
              className={`font-mono text-[11px] font-bold ${
                coeffs.biboStable ? "text-emerald-300" : "text-rose-400"
              }`}
            >
              {coeffs.biboStable ? `BIBO Stable (|p|=${poleR.toFixed(2)})` : `UNSTABLE (|p|=${poleR.toFixed(2)} >= 1)`}
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 280 280"
            onPointerMove={(e) => {
              if (dragging) updateFromPointer(e.clientX, e.clientY, dragging);
            }}
            onPointerUp={() => setDragging(null)}
            onPointerCancel={() => setDragging(null)}
            style={{ touchAction: "none" }}
            className="mx-auto w-full max-w-[300px] aspect-square rounded-xl border border-slate-800 bg-[#060b14] select-none"
          >
            {/* Axes */}
            <line x1="12" y1={cy} x2="268" y2={cy} stroke="#1e293b" strokeWidth="1" />
            <line x1={cx} y1="12" x2={cx} y2="268" stroke="#1e293b" strokeWidth="1" />

            {/* Stable Unit Circle */}
            <circle
              cx={cx}
              cy={cy}
              r={unitPx}
              fill="rgba(52, 211, 153, 0.04)"
              stroke={coeffs.biboStable ? "#34d399" : "#f43f5e"}
              strokeDasharray="4 4"
              strokeWidth="1.6"
            />
            <text x={cx + unitPx + 4} y={cy - 4} fill="#94a3b8" fontSize="9">0° DC</text>
            <text x={cx - unitPx - 32} y={cy - 4} fill="#94a3b8" fontSize="9">180° Nyq</text>

            {/* Conjugate Zero Pair (O) */}
            <g
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                setDragging("zero");
              }}
              className="cursor-grab"
            >
              <circle cx={zeroCoords.x} cy={zeroCoords.yTop} r="14" fill="transparent" />
              <circle cx={zeroCoords.x} cy={zeroCoords.yTop} r="6" fill="#060b14" stroke="#22d3ee" strokeWidth="2.4" />
              <circle cx={zeroCoords.x} cy={zeroCoords.yBot} r="6" fill="#060b14" stroke="#22d3ee" strokeWidth="1.8" opacity="0.6" />
            </g>

            {/* Conjugate Pole Pair (X) */}
            <g
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                setDragging("pole");
              }}
              className="cursor-grab"
            >
              <circle cx={poleCoords.x} cy={poleCoords.yTop} r="15" fill="transparent" />
              <path
                d={`M${poleCoords.x - 5},${poleCoords.yTop - 5} L${poleCoords.x + 5},${poleCoords.yTop + 5} M${poleCoords.x - 5},${poleCoords.yTop + 5} L${poleCoords.x + 5},${poleCoords.yTop - 5}`}
                stroke="#c084fc"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d={`M${poleCoords.x - 4},${poleCoords.yBot - 4} L${poleCoords.x + 4},${poleCoords.yBot + 4} M${poleCoords.x - 4},${poleCoords.yBot + 4} L${poleCoords.x + 4},${poleCoords.yBot - 4}`}
                stroke="#c084fc"
                strokeWidth="1.8"
                opacity="0.55"
                strokeLinecap="round"
              />
            </g>
          </svg>
          <div className="flex justify-between text-[11px] text-slate-400">
            <span className="text-purple-300 font-semibold">× Poles: |p|={poleR.toFixed(2)}, {poleAngleDeg.toFixed(0)}°</span>
            <span className="text-cyan-300 font-semibold">○ Zeros: |z|={zeroR.toFixed(2)}, {zeroAngleDeg.toFixed(0)}°</span>
          </div>
        </div>

        {/* Right: Bode Curve, Impulse Response & Presets */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-cyan-300">Bode Magnitude |H(e^jω)| (dB)</span>
              <span className="font-mono text-slate-400">0° DC → 180° Nyquist</span>
            </div>
            <svg viewBox="0 0 320 100" className="w-full h-24 rounded-xl border border-slate-800 bg-[#060b14]">
              {/* 0 dB unity baseline */}
              <line x1="0" y1="41" x2="320" y2="41" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
              <path d={bodePath} fill="none" stroke="#22d3ee" strokeWidth="2.2" />
            </svg>

            <div className="flex justify-between text-xs pt-1">
              <span className="font-bold uppercase tracking-wider text-purple-300">Impulse Response h[n] (32 samples)</span>
              <span className="font-mono text-slate-400">b=[{coeffs.b0.toFixed(1)}, {coeffs.b1.toFixed(2)}, {coeffs.b2.toFixed(2)}]</span>
            </div>
            <svg viewBox="0 0 320 84" className="w-full h-20 rounded-xl border border-slate-800 bg-[#060b14]">
              <line x1="0" y1="42" x2="320" y2="42" stroke="#334155" strokeWidth="1" />
              {impulse.map((val, idx) => {
                const maxAmp = Math.max(1.2, ...impulse.map((v) => Math.abs(v)));
                const x = 6 + idx * 9.8;
                const y = 42 - (val / maxAmp) * 34;
                const col = coeffs.biboStable ? "#c084fc" : "#fb7185";
                return (
                  <g key={idx}>
                    <line x1={x} y1="42" x2={x} y2={y} stroke={col} strokeWidth="1.6" />
                    <circle cx={x} cy={y} r="2.2" fill={col} />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Filter Archetypes</div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[40px] rounded-xl border px-3 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-purple-500/50 bg-purple-500/15 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <div className="font-bold">{p.label}</div>
                </button>
              ))}
            </div>
          </div>

          {backendEval && (
            <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4 space-y-1 text-xs">
              <div className="font-bold text-purple-200 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Filter Diagnosis ({backendEval.filter_kind.toUpperCase()})
              </div>
              <p className="text-slate-200 leading-relaxed">{backendEval.summary}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
