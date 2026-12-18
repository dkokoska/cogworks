import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyWindow,
  buildKSpaceMask,
  computeAliasedFrequency,
  computeBiquadFromPoleZero,
  computeImpulseResponse,
  evaluateBodeResponse,
  FFT2D_SIZE,
  fft2dCentered,
  fftRadix2,
  generate2dScene,
  ifft2dCentered,
  synthesizeHarmonics,
} from "../src/factories/signals/signalsMath";

describe("signalsMath kernels", () => {
  it("conserves Parseval energy and reconstructs time-domain signals under FFT -> IFFT round-trip", () => {
    const N = 128;
    const wave = synthesizeHarmonics([1, 0, 0.33, 0, 0.2], N, 4);
    const re = new Float64Array(wave);
    const im = new Float64Array(N);

    let timeEnergy = 0;
    for (let i = 0; i < N; i++) timeEnergy += wave[i] * wave[i];

    fftRadix2(re, im, false);
    let freqEnergy = 0;
    for (let k = 0; k < N; k++) freqEnergy += (re[k] * re[k] + im[k] * im[k]) / N;
    assert.ok(Math.abs(timeEnergy - freqEnergy) < 1e-6, `Parseval mismatch: ${timeEnergy} vs ${freqEnergy}`);

    fftRadix2(re, im, true);
    let maxErr = 0;
    for (let i = 0; i < N; i++) {
      maxErr = Math.max(maxErr, Math.abs(re[i] - wave[i]));
    }
    assert.ok(maxErr < 1e-5, `FFT round-trip error ${maxErr}`);
  });

  it("folds sub-Nyquist frequencies accurately and applies Hann/Blackman edge tapers", () => {
    const alias = computeAliasedFrequency(17, 20);
    assert.equal(alias.nyquistHz, 10);
    assert.equal(alias.isAliased, true);
    assert.ok(Math.abs(alias.aliasHz - 3) < 1e-6);

    const clean = computeAliasedFrequency(7, 20);
    assert.equal(clean.isAliased, false);
    assert.ok(Math.abs(clean.aliasHz - 7) < 1e-6);

    const ones = new Float64Array(64).fill(1);
    const hann = applyWindow(ones, "hann");
    const blackman = applyWindow(ones, "blackman");
    assert.ok(Math.abs(hann[0]) < 1e-6 && Math.abs(hann[63]) < 1e-6);
    assert.ok(Math.abs(hann[32] - 1) < 0.01);
    assert.ok(Math.abs(blackman[0]) < 1e-6 && blackman[32] > 0.99);
  });

  it("produces decaying BIBO impulse responses inside |p| < 1 and diverges outside |p| > 1", () => {
    const stable = computeBiquadFromPoleZero(0.85, 55, 1.0, 55, 1.0);
    const hStable = computeImpulseResponse(stable, 64);
    assert.ok(Math.abs(hStable[63]) < 0.05, `Expected stable impulse decay, got ${hStable[63]}`);

    const bode = evaluateBodeResponse(stable, 91);
    const minDb = bode.reduce((m, p) => Math.min(m, p.db), 99);
    assert.ok(minDb < -18, `Expected deep notch in Bode response, got ${minDb}`);

    const unstable = computeBiquadFromPoleZero(1.08, 45, 0.5, 45, 1.0);
    const hUnstable = computeImpulseResponse(unstable, 48);
    assert.ok(Math.abs(hUnstable[47]) > 5, `Expected unstable growth > 5, got ${hUnstable[47]}`);
  });

  it("round-trips 2D centered FFT and suppresses scanlines cleanly under notch_stripes mask", () => {
    const { corrupted, clean } = generate2dScene("rings_scanlines", FFT2D_SIZE);
    const spec = fft2dCentered(corrupted, FFT2D_SIZE);
    const roundTrip = ifft2dCentered(spec.re, spec.im, FFT2D_SIZE);

    let maxErr = 0;
    for (let i = 0; i < corrupted.length; i++) {
      maxErr = Math.max(maxErr, Math.abs(roundTrip[i] - corrupted[i]));
    }
    assert.ok(maxErr < 1e-4, `2D FFT round-trip error ${maxErr}`);

    const mask = buildKSpaceMask("notch_stripes", "rings_scanlines", 10, FFT2D_SIZE);
    const maskedRe = new Float64Array(spec.re.length);
    const maskedIm = new Float64Array(spec.im.length);
    for (let i = 0; i < mask.length; i++) {
      maskedRe[i] = spec.re[i] * mask[i];
      maskedIm[i] = spec.im[i] * mask[i];
    }
    const denoised = ifft2dCentered(maskedRe, maskedIm, FFT2D_SIZE);

    let errBefore = 0;
    let errAfter = 0;
    for (let i = 0; i < clean.length; i++) {
      errBefore += (corrupted[i] - clean[i]) ** 2;
      errAfter += (denoised[i] - clean[i]) ** 2;
    }
    assert.ok(errAfter < errBefore * 0.35, `Expected notch mask to cut MSE sharply (${errAfter} vs ${errBefore})`);
  });
});
