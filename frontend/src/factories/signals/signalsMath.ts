// Pure deterministic Cooley-Tukey Radix-2 FFT, 2D FFT, Nyquist folding & Z-plane DSP math.

export const FFT2D_SIZE = 64;

export function fftRadix2(re: Float64Array, im: Float64Array, inverse = false): void {
  const n = re.length;
  if (n <= 1 || (n & (n - 1)) !== 0) return;

  // Bit-reversal permutation
  let j = 0;
  for (let i = 1; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      const ti = im[i];
      re[i] = re[j];
      im[i] = im[j];
      re[j] = tr;
      im[j] = ti;
    }
  }

  // Cooley-Tukey butterfly stages
  const dir = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const stepAngle = (dir * 2 * Math.PI) / len;
    const wStepRe = Math.cos(stepAngle);
    const wStepIm = Math.sin(stepAngle);
    for (let start = 0; start < n; start += len) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < half; k++) {
        const idx1 = start + k;
        const idx2 = idx1 + half;
        const oddRe = re[idx2] * wRe - im[idx2] * wIm;
        const oddIm = re[idx2] * wIm + im[idx2] * wRe;
        re[idx2] = re[idx1] - oddRe;
        im[idx2] = im[idx1] - oddIm;
        re[idx1] = re[idx1] + oddRe;
        im[idx1] = im[idx1] + oddIm;

        const nextWRe = wRe * wStepRe - wIm * wStepIm;
        wIm = wRe * wStepIm + wIm * wStepRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    const invN = 1 / n;
    for (let i = 0; i < n; i++) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

export function synthesizeHarmonics(
  harmonics: number[],
  length = 256,
  cycles = 2
): Float64Array {
  const out = new Float64Array(length);
  for (let n = 0; n < length; n++) {
    const theta = (2 * Math.PI * cycles * n) / length;
    let sum = 0;
    for (let h = 0; h < harmonics.length; h++) {
      sum += harmonics[h] * Math.sin((h + 1) * theta);
    }
    out[n] = sum;
  }
  return out;
}

export function applyWindow(
  samples: Float64Array,
  windowType: "rectangular" | "hann" | "blackman"
): Float64Array {
  const n = samples.length;
  const out = new Float64Array(n);
  if (windowType === "rectangular" || n <= 1) {
    out.set(samples);
    return out;
  }
  const denom = n - 1;
  for (let i = 0; i < n; i++) {
    const ratio = (2 * Math.PI * i) / denom;
    const w =
      windowType === "blackman"
        ? 0.42 - 0.5 * Math.cos(ratio) + 0.08 * Math.cos(2 * ratio)
        : 0.5 * (1 - Math.cos(ratio));
    out[i] = samples[i] * w;
  }
  return out;
}

export function computeAliasedFrequency(signalHz: number, sampleRateHz: number): {
  nyquistHz: number;
  isAliased: boolean;
  aliasHz: number;
} {
  const fs = Math.max(1e-4, sampleRateHz);
  const nyquistHz = fs / 2;
  const nearest = Math.round(signalHz / fs) * fs;
  const aliasHz = Math.abs(signalHz - nearest);
  return {
    nyquistHz,
    isAliased: signalHz > nyquistHz,
    aliasHz,
  };
}

// ── Z-Plane Conjugate Biquad Filter ──

export interface BiquadCoefficients {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
  biboStable: boolean;
}

export function computeBiquadFromPoleZero(
  poleR: number,
  poleAngleDeg: number,
  zeroR: number,
  zeroAngleDeg: number,
  gain = 1
): BiquadCoefficients {
  const pa = (poleAngleDeg * Math.PI) / 180;
  const za = (zeroAngleDeg * Math.PI) / 180;
  return {
    b0: gain,
    b1: -2 * zeroR * Math.cos(za) * gain,
    b2: zeroR * zeroR * gain,
    a1: -2 * poleR * Math.cos(pa),
    a2: poleR * poleR,
    biboStable: poleR < 1.0,
  };
}

export function computeImpulseResponse(coeff: BiquadCoefficients, length = 32): number[] {
  const out: number[] = [];
  let y1 = 0;
  let y2 = 0;
  for (let n = 0; n < length; n++) {
    const x0 = n === 0 ? 1 : 0;
    const x1 = n === 1 ? 1 : 0;
    const x2 = n === 2 ? 1 : 0;
    const y = Math.max(-50, Math.min(50, coeff.b0 * x0 + coeff.b1 * x1 + coeff.b2 * x2 - coeff.a1 * y1 - coeff.a2 * y2));
    out.push(y);
    y2 = y1;
    y1 = y;
  }
  return out;
}

export function evaluateBodeResponse(
  coeff: BiquadCoefficients,
  steps = 90
): { deg: number; db: number; phaseDeg: number }[] {
  const out: { deg: number; db: number; phaseDeg: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const w = (Math.PI * i) / steps;
    const nRe = coeff.b0 + coeff.b1 * Math.cos(w) + coeff.b2 * Math.cos(2 * w);
    const nIm = -coeff.b1 * Math.sin(w) - coeff.b2 * Math.sin(2 * w);
    const dRe = 1 + coeff.a1 * Math.cos(w) + coeff.a2 * Math.cos(2 * w);
    const dIm = -coeff.a1 * Math.sin(w) - coeff.a2 * Math.sin(2 * w);
    const mag = Math.hypot(nRe, nIm) / Math.max(1e-5, Math.hypot(dRe, dIm));
    const db = Math.max(-60, Math.min(40, 20 * Math.log10(Math.max(1e-4, mag))));
    const phaseDeg = ((Math.atan2(nIm, nRe) - Math.atan2(dIm, dRe)) * 180) / Math.PI;
    out.push({ deg: (w * 180) / Math.PI, db, phaseDeg });
  }
  return out;
}

// ── Separable 2D FFT (Centered k-Space) ──

export function fft2dCentered(
  spatialReal: Float64Array,
  size = FFT2D_SIZE
): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(size * size);
  const im = new Float64Array(size * size);

  // Pre-multiply by (-1)^(x+y) to center DC (0,0) at (size/2, size/2)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sign = ((x + y) & 1) === 0 ? 1 : -1;
      re[y * size + x] = spatialReal[y * size + x] * sign;
    }
  }

  const rowRe = new Float64Array(size);
  const rowIm = new Float64Array(size);
  for (let y = 0; y < size; y++) {
    const off = y * size;
    for (let x = 0; x < size; x++) {
      rowRe[x] = re[off + x];
      rowIm[x] = im[off + x];
    }
    fftRadix2(rowRe, rowIm, false);
    for (let x = 0; x < size; x++) {
      re[off + x] = rowRe[x];
      im[off + x] = rowIm[x];
    }
  }

  const colRe = new Float64Array(size);
  const colIm = new Float64Array(size);
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      colRe[y] = re[y * size + x];
      colIm[y] = im[y * size + x];
    }
    fftRadix2(colRe, colIm, false);
    for (let y = 0; y < size; y++) {
      re[y * size + x] = colRe[y];
      im[y * size + x] = colIm[y];
    }
  }

  return { re, im };
}

export function ifft2dCentered(
  specRe: Float64Array,
  specIm: Float64Array,
  size = FFT2D_SIZE
): Float64Array {
  const re = new Float64Array(specRe);
  const im = new Float64Array(specIm);

  const rowRe = new Float64Array(size);
  const rowIm = new Float64Array(size);
  for (let y = 0; y < size; y++) {
    const off = y * size;
    for (let x = 0; x < size; x++) {
      rowRe[x] = re[off + x];
      rowIm[x] = im[off + x];
    }
    fftRadix2(rowRe, rowIm, true);
    for (let x = 0; x < size; x++) {
      re[off + x] = rowRe[x];
      im[off + x] = rowIm[x];
    }
  }

  const colRe = new Float64Array(size);
  const colIm = new Float64Array(size);
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      colRe[y] = re[y * size + x];
      colIm[y] = im[y * size + x];
    }
    fftRadix2(colRe, colIm, true);
    for (let y = 0; y < size; y++) {
      re[y * size + x] = colRe[y];
      im[y * size + x] = colIm[y];
    }
  }

  const spatial = new Float64Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sign = ((x + y) & 1) === 0 ? 1 : -1;
      spatial[y * size + x] = re[y * size + x] * sign;
    }
  }
  return spatial;
}

export function generate2dScene(sceneId: string, size = FFT2D_SIZE): {
  corrupted: Float64Array;
  clean: Float64Array;
} {
  const clean = new Float64Array(size * size);
  const corrupted = new Float64Array(size * size);
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - half;
      const dy = y - half;
      const r = Math.hypot(dx, dy);
      let base = 0.08;

      if (sceneId === "rings_scanlines") {
        base =
          r < 22
            ? 0.35 + 0.45 * Math.max(0, Math.cos((r * Math.PI) / 5.5))
            : 0.06;
        const stripe = 0.24 * Math.cos((2 * Math.PI * (6 * x + 6 * y)) / size);
        clean[y * size + x] = base;
        corrupted[y * size + x] = Math.max(0, Math.min(1, base + stripe));
      } else if (sceneId === "grid_moire") {
        const box = Math.abs(dx) < 20 && Math.abs(dy) < 20;
        const cross = Math.abs(dx) < 4 || Math.abs(dy) < 4;
        base = box ? (cross ? 0.92 : 0.45) : 0.08;
        const moire = 0.25 * Math.cos((2 * Math.PI * (8 * x - 5 * y)) / size);
        clean[y * size + x] = base;
        corrupted[y * size + x] = Math.max(0, Math.min(1, base + moire));
      } else if (sceneId === "galaxy_noise") {
        const core = 0.85 * Math.exp(-(r * r) / 140);
        const arm = 0.25 * Math.exp(-Math.pow(r - 16, 2) / 16);
        base = Math.min(1, 0.06 + core + arm);
        // Deterministic pseudo-random grain
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const grain = ((hash - Math.floor(hash)) - 0.5) * 0.44;
        clean[y * size + x] = base;
        corrupted[y * size + x] = Math.max(0, Math.min(1, base + grain));
      } else {
        // shapes_edges
        const rect1 = x >= 10 && x <= 30 && y >= 12 && y <= 34;
        const circ = Math.hypot(x - 42, y - 38) <= 13;
        base = rect1 ? 0.78 : circ ? 0.92 : 0.1;
        clean[y * size + x] = base;
        corrupted[y * size + x] = base;
      }
    }
  }
  return { corrupted, clean };
}

export function buildKSpaceMask(
  mode: string,
  sceneId: string,
  cutoffRadius = 10,
  size = FFT2D_SIZE
): Float32Array {
  const mask = new Float32Array(size * size);
  mask.fill(1.0);
  const c = size / 2;

  if (mode === "lowpass") {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.hypot(x - c, y - c) > cutoffRadius) mask[y * size + x] = 0;
      }
    }
  } else if (mode === "highpass") {
    const r = Math.min(16, Math.max(2, cutoffRadius * 0.45));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.hypot(x - c, y - c) < r) mask[y * size + x] = 0;
      }
    }
  } else if (mode === "notch_stripes") {
    // Zero conjugate stripe spikes
    const spikes: [number, number][] =
      sceneId === "grid_moire"
        ? [
            [c + 8, c - 5],
            [c - 8, c + 5],
          ]
        : [
            [c + 6, c + 6],
            [c - 6, c - 6],
          ];
    for (const [sx, sy] of spikes) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy > 5) continue;
          const xx = sx + dx;
          const yy = sy + dy;
          if (xx >= 0 && xx < size && yy >= 0 && yy < size) {
            mask[yy * size + xx] = 0;
          }
        }
      }
    }
  }
  return mask;
}
