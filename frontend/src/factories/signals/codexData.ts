import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { SignalsLabAction } from "../../core/types";

export const SIGNALS_CODEX_CHAPTERS: CodexChapter<SignalsLabAction>[] = [
  {
    id: "signals-ch1-fourier",
    unitId: "sig1-fourier",
    chapterNum: 1,
    code: "Unit 1 · Fourier Series & Harmonics",
    title: "Decomposing Waves Into Orthogonal Harmonics",
    subtitle: "Euler's Phasors, Odd vs. All-Integer Timbre & Why Gibbs ~9% Overshoot Survives Every Step Edge",
    accent: "#22d3ee",
    readMinutes: 6,
    hook: "One complex brass note or jagged square voltage is literally a chord of pure smooth sine waves rotating at integer speeds—and even adding 10,000 of them cannot flatten a ~9% horn beside vertical jumps.",
    keyTakeaway:
      "**Fourier orthogonality** isolates each harmonic cleanly without crosstalk. **Square waves** contain only `1/n` odd harmonics; **Sawtooth waves** add even harmonics (`1/n` all). Truncating sharp steps leaves the **~8.95% Gibbs overshoot**.",
    featuredDemoId: "signals-fourier",
    featuredDemoLabel: "Play WebAudio Fourier Synth",
    labId: "sig-lab-1",
    labTitle: "Lab 1: Additive Fourier Synthesis",
    sections: [
      {
        id: "signals-1-harmonics",
        heading: "1. Timbre Is the Geometry of Harmonic Weights",
        body: "Multiplying two distinct harmonics $\\sin(m\\omega t)$ and $\\sin(n\\omega t)$ integrates identically to zero over one full cycle—making harmonics orthogonal basis vectors. Boosting upper partials lifts the **Spectral Centroid**, shifting hollow woodwind warmth into bright metallic brass.",
        links: [
          {
            label: "Sculpt Square vs Sawtooth Waves + Audio",
            description: "Toggle WebAudio synth & watch Radix-2 FFT spikes jump",
            kind: "sandbox",
            action: { tab: "fourier-lab", fourierPreset: "square_wave" },
          },
          {
            label: "Compare Hollow Clarinet Tube Harmonics",
            description: "Listen to suppressed even partials in closed cylindrical pipes",
            kind: "sandbox",
            action: { tab: "fourier-lab", fourierPreset: "clarinet_odd" },
          },
        ],
      },
    ],
  },
  {
    id: "signals-ch2-fft",
    unitId: "sig2-dft-fft",
    chapterNum: 2,
    code: "Unit 2 · DFT & Cooley–Tukey FFT",
    title: "The $O(N \\log N)$ Butterfly Symmetry Behind Modern DSP",
    subtitle: "Roots of Unity, Even/Odd Divide-and-Conquer & Parseval's Energy Identity Across Domains",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "A direct matrix DFT over 1 second of 48 kHz audio needs 2.3 billion operations—yet exploiting opposite roots of unity shrinks it 3,000× so your phone runs dozens of spectrograms effortlessly.",
    keyTakeaway:
      "**Cooley–Tukey FFT** pairs conjugate/half-period symmetries ($\\omega_N^{k+N/2} = -\\omega_N^k$) to merge even and odd sub-DFTs in **$O(N \\log N)$**. By **Parseval's Theorem**, total energy stays strictly equal across time and frequency.",
    labId: "sig-lab-2",
    labTitle: "Lab 2: FFT Bins & Leakage Windows",
    sections: [
      {
        id: "signals-2-parseval",
        heading: "1. Unitarily Rotating Signal Energy",
        body: "Zero-padding an FFT frame interpolates smoother bin dots without improving genuine two-tone frequency separation—only longer observation time $T = N / f_s$ narrows $\\Delta f = 1/T$.",
        links: [
          {
            label: "Inspect Spectral Leakage & Parseval Energy",
            description: "Compare off-bin smearing in Rectangular vs Hann tapers",
            kind: "sandbox",
            action: { tab: "nyquist-lab", nyquistPreset: "window_leakage_rect" },
          },
        ],
      },
    ],
  },
  {
    id: "signals-ch3-nyquist",
    unitId: "sig3-nyquist",
    chapterNum: 3,
    code: "Unit 3 · Nyquist & Windowing",
    title: "Sampling Limits, Wagon-Wheel Aliasing & Tapers",
    subtitle: "Why 17 Hz Turns Into 3 Hz Below f_s = 20 Hz, Why Anti-Aliasing Lives in Hardware & Hann Windows",
    accent: "#14b8a6",
    readMinutes: 7,
    hook: "Sample a spinning 17 Hz tone at 20 snapshots per second and the dots trace out a smooth 3 Hz backwards phantom—indistinguishable forever from a true 3 Hz wave!",
    keyTakeaway:
      "**Nyquist–Shannon** demands $f_s > 2 f_{\\max}$; frequencies above $f_s / 2$ fold cleanly to $|f_{\\text{sig}} - k f_s|$ and can only be blocked by an **analog anti-aliasing filter** BEFORE sampling. **Hann** (`-31.5 dB`) and **Blackman** (`-58.1 dB`) windows cure finite-block edge leakage.",
    featuredDemoId: "signals-nyquist",
    featuredDemoLabel: "Trigger Wagon-Wheel Aliasing",
    labId: "sig-lab-3",
    labTitle: "Lab 3: Nyquist Rate & Wagon-Wheel Aliasing",
    sections: [
      {
        id: "signals-3-folding",
        heading: "1. Irreversible Folding vs Recoverable Leakage",
        body: "Analog anti-aliasing removes ultrasonic interference prior to ADC quantization; **window functions** fix an orthogonal artifact—the sharp step between frame end and periodic wrap-around.",
        links: [
          {
            label: "Launch 17 Hz Aliasing Visualizer",
            description: "Watch phantom 3 Hz wave fit the exact 20 Hz sample dots",
            kind: "sandbox",
            action: { tab: "nyquist-lab", nyquistPreset: "wagon_wheel_alias" },
          },
        ],
      },
    ],
  },
  {
    id: "signals-ch4-lti",
    unitId: "sig4-lti-conv",
    chapterNum: 4,
    code: "Unit 4 · LTI Systems & Convolution",
    title: "Impulse Responses, Convolution Theorem & BIBO Stability",
    subtitle: "One Clap Bottles an Entire Concert Hall — Turning Costly Slides Into Fast Frequency Multiplies",
    accent: "#6366f1",
    readMinutes: 6,
    hook: "Clap once inside an empty cathedral and record the fading echo $h[n]$—you now hold a mathematical fingerprint that reproduces that cathedral's acoustics on any song via pointwise FFT multiplication.",
    keyTakeaway:
      "Every causal LTI system is fully specified by its unit **impulse response $h[n]$**. **Convolution Theorem** equates $(x * h)[n] \\leftrightarrow X(\\omega)\\cdot H(\\omega)$, and **BIBO stability** holds iff $\\sum |h[n]| < \\infty$ (all causal poles inside $|z| < 1$).",
    labId: "sig-lab-4",
    labTitle: "Lab 4: Impulse Responses & LTI Stability",
    sections: [
      {
        id: "signals-4-bibo",
        heading: "1. Reading Stability Straight Off Impulse Decay",
        body: "Note zero-padding rule for fast FFT convolution: always pad sequences cleanly past $L_x + L_h - 1$ before multiplying spectra so tail echoes never wrap around onto the beginning!",
        links: [
          {
            label: "Inspect BIBO Stable vs Divergent Impulses h[n]",
            description: "Compare |p| = 0.72 smoothing vs |p| = 1.05 exponential blowup",
            kind: "sandbox",
            action: { tab: "zplane-lab", filterPreset: "unstable_pole" },
          },
        ],
      },
    ],
  },
  {
    id: "signals-ch5-zplane",
    unitId: "sig5-zplane",
    chapterNum: 5,
    code: "Unit 5 · Z-Plane Pole–Zero Filters",
    title: "Sculpting Resonances & Surgical 60 Hz Hum Notches",
    subtitle: "Geometry Along the Complex Unit Circle |z|=1, Conjugate Pairs, FIR Linear Phase & Recursive IIR",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Imagine stretching a rubber sheet tent over the complex plane: plant pole stakes (`×`) near the unit circle to push mountains up, pin zero tacks (`○`) onto the rim to dig bottomless 60 Hz valleys!",
    keyTakeaway:
      "Walking counter-clockwise from $z = +1$ (0 Hz DC) to $z = -1$ (Nyquist) traces the entire **Bode frequency curve**: $|H(e^{j\\omega})| = \\prod |e^{j\\omega} - z_i| / \\prod |e^{j\\omega} - p_k|$. Symmetric **FIR** filters keep exact linear phase; **IIR** achieves crisp notches cheaply with feedback poles inside $|z|<1$.",
    featuredDemoId: "signals-zplane",
    featuredDemoLabel: "Drag Poles & Zeros on Z-Plane",
    labId: "sig-lab-5",
    labTitle: "Lab 5: Dragging Z-Plane Poles & Notches",
    sections: [
      {
        id: "signals-5-notch",
        heading: "1. Why Poles Back Up Zeros in Real Notch Filters",
        body: "Putting a unit-circle zero at $e^{\\pm j\\omega_0}$ silences exact power-line hum, while tucking a conjugate pole directly behind it at $r \\approx 0.86$ keeps neighboring bass and midrange frequencies completely flat.",
        links: [
          {
            label: "Open Draggable Z-Plane Filter Lab",
            description: "Drag conjugate × and ○ handles & audition filtered noise live",
            kind: "sandbox",
            action: { tab: "zplane-lab", filterPreset: "notch_60hz" },
          },
        ],
      },
    ],
  },
  {
    id: "signals-ch6-2d",
    unitId: "sig6-2d-stft",
    chapterNum: 6,
    code: "Unit 6 · Spectrograms & 2D Image FFT",
    title: "Gabor Time–Frequency Trade-Offs & 2D $k$-Space Surgery",
    subtitle: "Why Pinpointing Pitch Blurs Clicks (Δt·Δf ≥ 1/4π) and How Two Dots Erase Periodic Image Stripes",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Diagonal interference bars ruin an entire astronomical image across all 4,096 pixels—yet inside 2D Fourier k-space those bars shrink to just TWO tiny glowing dots you can erase with one brush tap!",
    keyTakeaway:
      "**Gabor Uncertainty** ($\\Delta t \\cdot \\Delta f \\ge \\frac{1}{4\\pi}$) prevents one rigid STFT window from resolving fast transients and deep pitch together. In **2D k-space**, center low frequencies hold smooth image contrast, outer corners encode sharp edges, and global periodic waves concentrate into isolated spikes.",
    featuredDemoId: "signals-fft2d",
    featuredDemoLabel: "Paint 2D k-Space Masks",
    labId: "sig-lab-6",
    labTitle: "Lab 6: 2D k-Space Image FFT & Filtering",
    sections: [
      {
        id: "signals-6-kspace",
        heading: "1. Contrast at Center, Edges on the Rim",
        body: "Separable row-then-column 1D FFTs transform an $N\\times N$ image in $O(N^2 \\log N)$. Zeroing center DC yields crisp glowing edges (**High-Pass**); keeping only the central disk smooths sensor dust (**Low-Pass**).",
        links: [
          {
            label: "Erase Stripes & Extract Edges in 2D FFT",
            description: "Paint directly onto centered k-space and see live IFFT output",
            kind: "sandbox",
            action: { tab: "fft2d-lab", fft2dPreset: "rings_scanlines", fft2dMask: "notch_stripes" },
          },
        ],
      },
    ],
  },
];
