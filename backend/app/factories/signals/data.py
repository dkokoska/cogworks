"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Signal Processing, DSP & Acoustics (signals)."""

from __future__ import annotations

from typing import Any

SIGNALS_UNITS: list[dict[str, Any]] = [
    {
        "id": "sig1-fourier",
        "code": "Unit 1",
        "title": "Fourier Series, Harmonics & Complex Exponentials",
        "subtitle": "Orthogonal Sine/Cosine Basis, Euler Phasors e^(jωt), Gibbs Overshoot & Musical Timbre",
        "duration_min": 22,
        "accent": "#22d3ee",
        "description": (
            "Decompose any periodic sound or electrical waveform into orthogonal harmonics using Euler's phasors e^(jωt). "
            "Hear how adding odd harmonics sculpts hollow clarinets vs bright sawtooth brass—and why sharp jumps leave a 9% Gibbs ringing overshoot."
        ),
        "key_concepts": [
            "Fourier Series",
            "Euler Phasor",
            "Orthogonality",
            "Gibbs Phenomenon",
            "Spectral Centroid",
        ],
    },
    {
        "id": "sig2-dft-fft",
        "code": "Unit 2",
        "title": "Discrete Fourier Transform & Cooley–Tukey FFT",
        "subtitle": "N-th Roots of Unity, O(N²) → O(N log N) Butterfly Divide-and-Conquer & Parseval Energy",
        "duration_min": 24,
        "accent": "#38bdf8",
        "description": (
            "Discover the symmetry inside N-th roots of unity that lets the Cooley–Tukey Fast Fourier Transform reuse even/odd sub-problems, "
            "dropping complexity from O(N²) to O(N log N) while preserving total signal energy identically across time and frequency (Parseval's theorem)."
        ),
        "key_concepts": [
            "Fast Fourier Transform",
            "Roots of Unity",
            "Parseval's Theorem",
            "Butterfly Split",
            "Magnitude vs Phase",
        ],
    },
    {
        "id": "sig3-nyquist",
        "code": "Unit 3",
        "title": "Sampling, Nyquist–Shannon Theorem & Window Leakage",
        "subtitle": "Folding Above f_s / 2, Wagon-Wheel Aliasing, Anti-Aliasing Analog Filters & Hann vs Blackman Windows",
        "duration_min": 24,
        "accent": "#14b8a6",
        "description": (
            "See why discrete snapshots become ambiguous past f_s / 2—folding high frequencies backward as phantom aliases—and why chopping finite frames "
            "leaks energy into neighboring FFT bins unless tapered by smooth Hann or Blackman windows."
        ),
        "key_concepts": [
            "Nyquist–Shannon Theorem",
            "Frequency Aliasing",
            "Spectral Leakage",
            "Hann Window",
            "Anti-Aliasing Filter",
        ],
    },
    {
        "id": "sig4-lti-conv",
        "code": "Unit 4",
        "title": "LTI Systems, Convolution & Impulse Responses",
        "subtitle": "Flip-and-Slide Impulse Sums y[n] = (x * h)[n], Convolution Theorem x*h ↔ X·H & BIBO Stability",
        "duration_min": 22,
        "accent": "#6366f1",
        "description": (
            "Characterize any Linear Time-Invariant system completely by one unit spike response h[n]. Watch slow time-domain convolution turns into elementwise multiplication X(ω)·H(ω) in the frequency domain."
        ),
        "key_concepts": [
            "Impulse Response",
            "Convolution Theorem",
            "LTI Linearity",
            "BIBO Stability",
            "Room Acoustics Reverb",
        ],
    },
    {
        "id": "sig5-zplane",
        "code": "Unit 5",
        "title": "Z-Transform, Pole–Zero Geometry & FIR/IIR Filters",
        "subtitle": "Unit Circle Frequency Walk |z| = 1, Resonant Poles vs 60 Hz Notch Zeros, Bode Curves & Phase",
        "duration_min": 25,
        "accent": "#a855f7",
        "description": (
            "Sculpt filters visually in the complex Z-plane: walk around the unit circle e^(jω) as nearby poles amplify resonance, unit-circle zeros carve surgical 60 Hz hum notches, and crossing |p| ≥ 1 triggers explosive instability."
        ),
        "key_concepts": [
            "Z-Transform",
            "Pole–Zero Plot",
            "Unit Circle",
            "FIR vs IIR Filter",
            "Bode Magnitude/Phase",
        ],
    },
    {
        "id": "sig6-2d-stft",
        "code": "Unit 6",
        "title": "Spectrograms, Gabor Uncertainty & 2D Image FFT",
        "subtitle": "Short-Time FFT Windows, Δt·Δf ≥ 1/4π Trade-Off, MRI k-Space & Periodic Stripe Denoising",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": (
            "Bridge time–frequency waterfalls (where sharpening pitch blurs click timing via Gabor uncertainty) straight into 2D spatial frequencies (k-space) to erase periodic scanlines or isolate sharp image edges effortlessly."
        ),
        "key_concepts": [
            "STFT Spectrogram",
            "Gabor Uncertainty",
            "2D k-Space",
            "Spatial Notch Filter",
            "High-Pass Edge Map",
        ],
    },
]

FOURIER_PRESETS: list[dict[str, Any]] = [
    {
        "id": "sine_pure",
        "label": "Pure Sine (Fundamental)",
        "fundamental_hz": 220,
        "harmonics": [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
        "note": "Single pure sinusoid at f₁ (0% THD) concentrating 100% of energy inside one spectral spike.",
    },
    {
        "id": "square_wave",
        "label": "Square Wave (1/n Odd)",
        "fundamental_hz": 220,
        "harmonics": [1.0, 0.0, 0.333, 0.0, 0.2, 0.0, 0.143, 0.0],
        "note": "Sum of odd harmonics 1, 3, 5, 7 weighted by 1/n—notice Gibbs 9% overshoot ears at steep edges.",
    },
    {
        "id": "sawtooth_wave",
        "label": "Bright Sawtooth (1/n All)",
        "fundamental_hz": 220,
        "harmonics": [1.0, 0.5, 0.333, 0.25, 0.2, 0.167, 0.143, 0.125],
        "note": "All integer harmonics weighted by 1/n produce rich brass/string buzz and sharp asymmetric ramps.",
    },
    {
        "id": "clarinet_odd",
        "label": "Clarinet Tube (1/n² Odd)",
        "fundamental_hz": 220,
        "harmonics": [1.0, 0.0, 0.42, 0.0, 0.18, 0.0, 0.08, 0.0],
        "note": "Closed cylindrical reed pipes suppress even harmonics, yielding warm hollow woody timbres.",
    },
    {
        "id": "dual_tone",
        "label": "Dual-Tone Beating (f₁ + f₂)",
        "fundamental_hz": 220,
        "harmonics": [0.7, 0.0, 0.0, 0.7, 0.0, 0.0, 0.0, 0.0],
        "note": "Equal 1st and 4th harmonics combine cleanly into two sharp FFT lines—like telephone DTMF dialing.",
    },
    {
        "id": "chirp_sweep",
        "label": "Harmonic Bell (High Overtones)",
        "fundamental_hz": 220,
        "harmonics": [0.35, 0.55, 0.25, 0.7, 0.15, 0.45, 0.1, 0.35],
        "note": "Boosted upper partials lift the Spectral Centroid bright above 800 Hz with metallic shimmer.",
    },
]

NYQUIST_PRESETS: list[dict[str, Any]] = [
    {
        "id": "oversampled_clean",
        "label": "Oversampled Clean (4× f_sig)",
        "signal_hz": 5.0,
        "sample_rate_hz": 24.0,
        "anti_alias": False,
        "window_type": "hann",
        "note": "Sampling well above 2·f_sig captures every crest and trough unambiguously.",
    },
    {
        "id": "nyquist_edge",
        "label": "Nyquist Knife-Edge (2.1×)",
        "signal_hz": 9.5,
        "sample_rate_hz": 20.0,
        "anti_alias": False,
        "window_type": "hann",
        "note": "Just above the 10 Hz Nyquist ceiling—samples still reconstruct 9.5 Hz, though amplitude beat wobbles.",
    },
    {
        "id": "wagon_wheel_alias",
        "label": "Wagon-Wheel Aliasing (f_sig > f_N)",
        "signal_hz": 17.0,
        "sample_rate_hz": 20.0,
        "anti_alias": False,
        "window_type": "rectangular",
        "note": "17 Hz sampled at 20 Hz violates f_s > 34 Hz and folds down cleanly as a 3 Hz backwards phantom wave!",
    },
    {
        "id": "window_leakage_rect",
        "label": "Rectangular Spectral Leakage",
        "signal_hz": 6.4,
        "sample_rate_hz": 32.0,
        "anti_alias": True,
        "window_type": "rectangular",
        "note": "Non-integer cycles inside a hard rectangular crop smear energy across dozens of adjacent bins (−13.3 dB sidelobes).",
    },
    {
        "id": "window_hann_clean",
        "label": "Hann Taper Suppressed Sidelobes",
        "signal_hz": 6.4,
        "sample_rate_hz": 32.0,
        "anti_alias": True,
        "window_type": "hann",
        "note": "Tapering edges smoothly to zero cuts sidelobe splatter down to −31.5 dB for cleaner dynamic range.",
    },
]

FILTER_PRESETS: list[dict[str, Any]] = [
    {
        "id": "lowpass_butter",
        "label": "Warm Low-Pass Smoothing",
        "pole_r": 0.72,
        "pole_angle_deg": 28.0,
        "zero_r": 1.0,
        "zero_angle_deg": 180.0,
        "note": "Zeros pinned at z = −1 (Nyquist) kill treble while low-angle poles preserve warm bass.",
    },
    {
        "id": "highpass_crisp",
        "label": "Crisp High-Pass Cut",
        "pole_r": 0.7,
        "pole_angle_deg": 148.0,
        "zero_r": 1.0,
        "zero_angle_deg": 0.0,
        "note": "Zeros pinned at z = +1 (DC 0 Hz) strip low rumble while high-frequency poles accentuate sparkle.",
    },
    {
        "id": "bandpass_res",
        "label": "Sharp Vocal Band-Pass Resonator",
        "pole_r": 0.91,
        "pole_angle_deg": 62.0,
        "zero_r": 0.95,
        "zero_angle_deg": 0.0,
        "note": "High-Q poles close to |z|=0.91 sing brightly at the chosen resonant frequency.",
    },
    {
        "id": "notch_60hz",
        "label": "Surgical 60 Hz Hum Notch",
        "pole_r": 0.86,
        "pole_angle_deg": 55.0,
        "zero_r": 1.0,
        "zero_angle_deg": 55.0,
        "note": "Zero sitting right ON the unit circle zeroes gain to −∞ dB at ω₀ while a nearby pole keeps passbands flat!",
    },
    {
        "id": "unstable_pole",
        "label": "Unstable Oscillator (|p| = 1.05)",
        "pole_r": 1.05,
        "pole_angle_deg": 50.0,
        "zero_r": 0.6,
        "zero_angle_deg": 180.0,
        "note": "Pushing a pole OUTSIDE the unit circle makes impulse response h[n] blow up exponentially (BIBO unstable!).",
    },
]

FFT2D_PRESETS: list[dict[str, Any]] = [
    {
        "id": "rings_scanlines",
        "label": "Target Rings + Scanline Interference",
        "recommended_mode": "notch_stripes",
        "note": "Diagonal camera interference adds two bright star dots in 2D k-space—masking ONLY those two peaks recovers pure rings cleanly.",
    },
    {
        "id": "grid_moire",
        "label": "Architectural Grid + Diagonal Moiré",
        "recommended_mode": "notch_stripes",
        "note": "Separating vertical/horizontal axis energy from off-axis moiré spikes restores crisp rectilinear geometry.",
    },
    {
        "id": "galaxy_noise",
        "label": "Noisy Starfield & Dust",
        "recommended_mode": "lowpass",
        "note": "High-frequency sensor salt-and-pepper noise scatters across outer k-space; low-pass center masking yields smooth structure.",
    },
    {
        "id": "shapes_edges",
        "label": "Geometric Shapes (Edge Extractor)",
        "recommended_mode": "highpass",
        "note": "Blocking the bright center DC spot in k-space turns flat blocks into crisp glowing outlines!",
    },
]

SIGNALS_LABS: list[dict[str, Any]] = [
    {
        "id": "sig-lab-1",
        "unit_id": "sig1-fourier",
        "title": "Lab 1: Additive Fourier Synthesis & Gibbs Ringing",
        "target_tab": "fourier-lab",
        "goal": "Build square, sawtooth, and clarinet waveforms from weighted integer harmonics and hear their spectra live.",
        "steps": [
            {
                "id": "sig-1-s1",
                "title": "Construct a 1/n Odd-Harmonic Square Wave",
                "instruction": "Load the Square Wave preset and observe the 9% Gibbs overshoot horns beside each vertical step.",
                "intuition": "Discontinuities force infinite high-frequency slopes; finite truncation leaves a constant ~9% ringing ripple.",
                "takeaway": "Square waves need only odd harmonics weighted inversely by harmonic number 1/n.",
                "action": {"tab": "fourier-lab", "fourierPreset": "square_wave"},
            },
            {
                "id": "sig-1-s2",
                "title": "Contrast Hollow Clarinet vs Bright Sawtooth",
                "instruction": "Flip between Clarinet Tube and Bright Sawtooth and watch Spectral Centroid jump upward with even partials.",
                "intuition": "Adding even harmonics makes waveforms asymmetric ramps rich in bright upper overtones.",
                "takeaway": "Timbre is the visual shape of harmonic weights across frequency bins.",
                "action": {"tab": "fourier-lab", "fourierPreset": "sawtooth_wave"},
            },
            {
                "id": "sig-1-s3",
                "title": "Verify Parseval Energy & Waterfall",
                "instruction": "Drag the 4th and 6th partial sliders manually while watching total RMS power match summed FFT bin squared energy.",
                "intuition": "Fourier rotation is an orthogonal unitary change of basis—length (energy) stays strictly conserved.",
                "takeaway": "Parseval's theorem guarantees energy in time equals energy across frequency.",
                "action": {"tab": "fourier-lab", "fourierPreset": "chirp_sweep"},
            },
        ],
    },
    {
        "id": "sig-lab-2",
        "unit_id": "sig2-dft-fft",
        "title": "Lab 2: FFT Bins, Roots of Unity & Leakage Windows",
        "target_tab": "nyquist-lab",
        "goal": "Inspect why off-grid frequencies smear into sidelobes and how Hann/Blackman tapers heal spectral resolution.",
        "steps": [
            {
                "id": "sig-2-s1",
                "title": "Trigger Off-Bin Rectangular Leakage",
                "instruction": "Run Rectangular Spectral Leakage (f=6.4 Hz) and inspect wide −13.3 dB sidelobe skirts spilling into neighbor bins.",
                "intuition": "Abruptly slicing a finite window creates wrap-around edge discontinuities that mimic artificial high frequencies.",
                "takeaway": "Hard rectangular truncation splatters non-integer sinusoids across the spectrum.",
                "action": {"tab": "nyquist-lab", "nyquistPreset": "window_leakage_rect"},
            },
            {
                "id": "sig-2-s2",
                "title": "Suppress Sidelobes With Hann & Blackman",
                "instruction": "Switch Window from Rectangular to Hann (−31.5 dB) and Blackman (−58.1 dB) to isolate weak neighboring tones.",
                "intuition": "Tapering window edges smoothly to zero eliminates wrap-around boundary cliffs at the cost of a slightly wider main lobe.",
                "takeaway": "Window choice trades main-lobe sharpness for sidelobe rejection.",
                "action": {"tab": "nyquist-lab", "nyquistPreset": "window_hann_clean"},
            },
            {
                "id": "sig-2-s3",
                "title": "Compare Complex Dual-Tone Beating",
                "instruction": "Jump to Fourier Lab and load Dual-Tone Beating to inspect clean amplitude modulation in time vs two isolated FFT spikes.",
                "intuition": "Fast beating packets in time translate effortlessly into simple separated peaks in frequency.",
                "takeaway": "The FFT turns tangled wave superpositions into sparse interpretable coordinates.",
                "action": {"tab": "fourier-lab", "fourierPreset": "dual_tone"},
            },
        ],
    },
    {
        "id": "sig-lab-3",
        "unit_id": "sig3-nyquist",
        "title": "Lab 3: Nyquist Rate & Wagon-Wheel Aliasing",
        "target_tab": "nyquist-lab",
        "goal": "Break the f_s > 2 f_max sampling bound to witness folded phantom waves and block them via analog anti-aliasing.",
        "steps": [
            {
                "id": "sig-3-s1",
                "title": "Inspect Clean Oversampled Capture",
                "instruction": "Run Oversampled Clean (5 Hz sampled at 24 Hz) so every oscillation sits well below the 12 Hz Nyquist bound.",
                "intuition": "More than two samples per cycle pins down both period and phase uniquely.",
                "takeaway": "No two waves below f_s / 2 can pass through the exact same discrete sample points.",
                "action": {"tab": "nyquist-lab", "nyquistPreset": "oversampled_clean"},
            },
            {
                "id": "sig-3-s2",
                "title": "Spawn a 3 Hz Phantom From 17 Hz",
                "instruction": "Load Wagon-Wheel Aliasing (17 Hz sampled at 20 Hz) and trace the slower orange phantom wave connecting the dots.",
                "intuition": "Just like wagon wheels spinning backwards on film, 17 Hz aliases to |17 − 20| = 3 Hz once sampled at 20 Hz.",
                "takeaway": "Aliasing is irreversible once sampled—high frequencies impersonate low ones permanently.",
                "action": {"tab": "nyquist-lab", "nyquistPreset": "wagon_wheel_alias"},
            },
            {
                "id": "sig-3-s3",
                "title": "Engage the Analog Anti-Aliasing Filter",
                "instruction": "Toggle Anti-Aliasing Filter ON before the ADC sampler to attenuate out-of-band energy safely below Nyquist.",
                "intuition": "Real ADCs MUST low-pass filter analog sound BEFORE sampling because software cannot un-fold aliases afterward.",
                "takeaway": "Anti-aliasing lives in analog hardware ahead of quantization.",
                "action": {"tab": "nyquist-lab", "nyquistPreset": "wagon_wheel_alias"},
            },
        ],
    },
    {
        "id": "sig-lab-4",
        "unit_id": "sig4-lti-conv",
        "title": "Lab 4: Impulse Responses & LTI Stability",
        "target_tab": "zplane-lab",
        "goal": "Read BIBO stability directly off impulse response h[n] decay vs explosive divergence inside the Z-plane.",
        "steps": [
            {
                "id": "sig-4-s1",
                "title": "Watch Decaying Impulse Tails",
                "instruction": "Load Warm Low-Pass Smoothing and inspect h[n] ringing smoothly down toward zero inside |p| < 1.",
                "intuition": "Poles strictly inside the unit circle multiply feedback exponentially by r^n < 1 so echoes always fade.",
                "takeaway": "Summable impulse responses guarantee BIBO stability for all bounded inputs.",
                "action": {"tab": "zplane-lab", "filterPreset": "lowpass_butter"},
            },
            {
                "id": "sig-4-s2",
                "title": "Ring a High-Q Band-Pass Resonator",
                "instruction": "Load Sharp Band-Pass (|p| = 0.91) and notice h[n] oscillates many cycles longer as poles hug the unit circle.",
                "intuition": "Moving poles radially toward 1.0 extends resonant decay time just like plucking a taut bell string.",
                "takeaway": "Radial pole distance |p| directly controls ringing bandwidth and resonance sharpness Q.",
                "action": {"tab": "zplane-lab", "filterPreset": "bandpass_res"},
            },
            {
                "id": "sig-4-s3",
                "title": "Trigger BIBO Instability Past |z| = 1",
                "instruction": "Load Unstable Oscillator (|p| = 1.05) to watch impulse response h[n] blow upward exponentially.",
                "intuition": "Any pole outside |z| = 1 creates positive feedback exceeding 100% per sample—exploding into digital clipping.",
                "takeaway": "Causal IIR filters remain stable IF AND ONLY IF every pole lies strictly inside |z| < 1.",
                "action": {"tab": "zplane-lab", "filterPreset": "unstable_pole"},
            },
        ],
    },
    {
        "id": "sig-lab-5",
        "unit_id": "sig5-zplane",
        "title": "Lab 5: Dragging Z-Plane Poles & Surgical 60 Hz Notches",
        "target_tab": "zplane-lab",
        "goal": "Design custom biquad magnitude curves geometrically by dragging conjugate poles (×) and zeros (○).",
        "steps": [
            {
                "id": "sig-5-s1",
                "title": "Carve a Surgical 60 Hz Notch",
                "instruction": "Load Surgical 60 Hz Hum Notch and notice the zero pinned right ON the unit circle dropping Bode gain cleanly below −40 dB.",
                "intuition": "When input e^(jω) lands directly on a zero z₀, distance |e^(jω) − z₀| hits zero—muting that frequency completely.",
                "takeaway": "Unit-circle zeros create razor-sharp rejection notches with poles restoring neighboring frequencies.",
                "action": {"tab": "zplane-lab", "filterPreset": "notch_60hz"},
            },
            {
                "id": "sig-5-s2",
                "title": "Flip Low-Pass Into Crisp High-Pass",
                "instruction": "Drag the Zero handle (○) from z = −1 (π rad) around to z = +1 (0 rad) and watch Bode gain invert.",
                "intuition": "Placing a zero at DC (0 Hz) removes steady offsets and lets crisp treble harmonics pass unobstructed.",
                "takeaway": "Geometric distance to poles (denominator) vs zeros (numerator) writes the entire Bode plot.",
                "action": {"tab": "zplane-lab", "filterPreset": "highpass_crisp"},
            },
            {
                "id": "sig-5-s3",
                "title": "Sweep Frequency Response Audibly",
                "instruction": "Toggle Audition Filter (WebAudio) briefly while dragging the pole angle across resonance bands.",
                "intuition": "Hearing filtered pink noise hiss turn into a whistling pitch bridges geometric pole angle straight to acoustics.",
                "takeaway": "Complex Z-plane angle θ corresponds literally to pitch frequency ω = θ·f_s / 2π.",
                "action": {"tab": "zplane-lab", "filterPreset": "bandpass_res"},
            },
        ],
    },
    {
        "id": "sig-lab-6",
        "unit_id": "sig6-2d-stft",
        "title": "Lab 6: 2D k-Space Image FFT & Spatial Filtering",
        "target_tab": "fft2d-lab",
        "goal": "Manipulate 2D spatial frequencies directly in k-space to delete periodic stripes, denoise clouds, and extract edges.",
        "steps": [
            {
                "id": "sig-6-s1",
                "title": "Paint Out Periodic Scanline Stripes",
                "instruction": "Load Target Rings + Scanline Interference and apply Notch Out Stripes (or click the two bright symmetric star spikes in k-space).",
                "intuition": "Global stripes across an entire photo collapse into just TWO tiny localized points in k-space!",
                "takeaway": "Periodic interference is easiest to cure in frequency space rather than pixel space.",
                "action": {"tab": "fft2d-lab", "fft2dPreset": "rings_scanlines", "fft2dMask": "notch_stripes"},
            },
            {
                "id": "sig-6-s2",
                "title": "Denoise Noisy Fields via Low-Pass k-Space",
                "instruction": "Load Noisy Starfield and switch mask to Low-Pass Center Disk to strip high-frequency sensor grain.",
                "intuition": "Broad shapes live near k-space center (low frequencies), whereas pixel grain scatters across the outer border.",
                "takeaway": "Low-pass filtering in k-space acts identically to spatial Gaussian blur.",
                "action": {"tab": "fft2d-lab", "fft2dPreset": "galaxy_noise", "fft2dMask": "lowpass"},
            },
            {
                "id": "sig-6-s3",
                "title": "Extract Glowing Edges by Blocking Center DC",
                "instruction": "Load Geometric Shapes and select High-Pass Edges—dropping the DC center leaves ONLY crisp object boundaries.",
                "intuition": "High-pass masks zero out uniform brightness averages, highlighting sudden spatial transitions cleanly.",
                "takeaway": "MRI k-space center encodes contrast; outer k-space encodes crisp anatomical edges.",
                "action": {"tab": "fft2d-lab", "fft2dPreset": "shapes_edges", "fft2dMask": "highpass"},
            },
        ],
    },
]

SIGNALS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "sig_q1",
        "unit_id": "sig1-fourier",
        "question": "Which harmonic weights synthesize a symmetrical square wave, and why do small horns (~9% overshoot) persist beside discontinuities?",
        "options": [
            "Only odd harmonics weighted by 1/n; truncating infinite series leaves the unavoidable Gibbs phenomenon overshoot.",
            "Only even harmonics weighted by 1/n²; caused by floating-point underflow.",
            "Equal white noise across every bin above 10 kHz.",
            "Single fundamental sine passed through a DC offset.",
        ],
        "correct_index": 0,
        "explanation": "Odd harmonics with 1/n decay converge in energy (L²) to a square step while leaving a persistent ~9% Gibbs peak near jumps.",
    },
    {
        "id": "sig_q2",
        "unit_id": "sig1-fourier",
        "question": "Why does Fourier analysis project signals onto complex exponentials e^(jωt) rather than keeping track of only cosines?",
        "options": [
            "Complex phasors unify amplitude and phase into one linear eigenfunction of LTI time shifts and derivatives (d/dt -> jω).",
            "Real sine waves cannot represent negative frequencies in audio cables.",
            "Complex exponentials bypass Parseval's energy identity.",
            "Audio hardware outputs imaginary voltage directly onto speakers.",
        ],
        "correct_index": 0,
        "explanation": "Complex exponentials are eigenfunctions of differentiation and time-shifting, turning calculus into pure algebraic phasor scaling.",
    },
    {
        "id": "sig_q3",
        "unit_id": "sig2-dft-fft",
        "question": "How does the Cooley–Tukey FFT drop DFT compute cost from O(N²) down to O(N log N)?",
        "options": [
            "It recursively splits the DFT into even-indexed and odd-indexed halves, exploiting periodic/conjugate symmetry of N-th roots of unity.",
            "It throws away odd frequencies above N/4 before multiplying.",
            "It replaces all trigonometric twiddle factors with integer rounding.",
            "It approximates only the largest 5 harmonic peaks iteratively.",
        ],
        "correct_index": 0,
        "explanation": "Roots of unity satisfy symmetry ω_N^(k + N/2) = -ω_N^k, allowing two N/2 sub-transforms to recombine in O(N) butterfly operations per log2(N) level.",
    },
    {
        "id": "sig_q4",
        "unit_id": "sig2-dft-fft",
        "question": "According to Parseval's Theorem, what happens to total signal energy when transforming an N-point buffer via a unitary DFT?",
        "options": [
            "Total squared energy ∑|x[n]|² equals (1/N)∑|X[k]|² strictly—Fourier transform is a pure rotation preserving norm.",
            "High-frequency energy doubles automatically each octave.",
            "Phase shifts destroy up to half of signal power.",
            "Energy concentrates inside bin 0 regardless of frequency.",
        ],
        "correct_index": 0,
        "explanation": "Complex exponential basis vectors are orthogonal, making the DFT an energy-preserving geometric rotation.",
    },
    {
        "id": "sig_q5",
        "unit_id": "sig3-nyquist",
        "question": "Suppose an analog 17 Hz tone is digitized WITHOUT an anti-aliasing filter at sample rate f_s = 20 Hz. What phantom frequency appears in the digital buffer?",
        "options": [
            "3 Hz (because 17 Hz exceeds the 10 Hz Nyquist bound and folds to |17 − 20| = 3 Hz).",
            "17 Hz cleanly with zero distortion.",
            "37 Hz only above the upper sample limit.",
            "0 Hz DC constant.",
        ],
        "correct_index": 0,
        "explanation": "At f_s = 20 Hz, frequencies wrap around multiples of 20 Hz; |17 − 20| = 3 Hz passes through the exact same sample values as a true 3 Hz tone.",
    },
    {
        "id": "sig_q6",
        "unit_id": "sig3-nyquist",
        "question": "Why does switching from a Rectangular window to a Hann window dramatically suppress spectral leakage (−13 dB -> −31.5 dB) when a tone sits between FFT bins?",
        "options": [
            "Hann smoothly tapers block endpoints down to zero, eliminating sharp boundary cliffs that spawn wide high-frequency sidelobes.",
            "Hann multiplies sample rate f_s by 4× in software.",
            "Rectangular windows drop odd samples randomly.",
            "Hann deletes phase information cleanly.",
        ],
        "correct_index": 0,
        "explanation": "Multiplying a signal by a window in time convolves its spectrum by the window's transform; smoother boundary tapering shrinks sidelobe amplitude rapidly.",
    },
    {
        "id": "sig_q7",
        "unit_id": "sig4-lti-conv",
        "question": "Why does the Convolution Theorem make frequency-domain filtering O(N log N) far faster than direct time convolution for long room-reverb impulse responses?",
        "options": [
            "Time-domain convolution (x * h)[n] maps directly to fast pointwise multiplication X[k] · H[k] in FFT space.",
            "FFT automatically shortens a 5-second hall impulse down to 3 taps.",
            "Multiplication in time corresponds to averaging in frequency.",
            "LTI filters violate time invariance inside FFT bins.",
        ],
        "correct_index": 0,
        "explanation": "Convolving two M=65k signals directly takes ~4 billion MACs; transforming, multiplying pointwise, and taking IFFT runs in milliseconds.",
    },
    {
        "id": "sig_q8",
        "unit_id": "sig4-lti-conv",
        "question": "What condition on impulse response h[n] guarantees a causal LTI filter is Bounded-Input Bounded-Output (BIBO) stable?",
        "options": [
            "Total impulse magnitude sum converges cleanly: ∑ |h[n]| < ∞ (in Z-plane: every pole strictly inside |z| < 1).",
            "h[0] must exceed 100.",
            "Impulse response h[n] must contain zero negative numbers.",
            "Filter zeros must sit outside |z| > 2.",
        ],
        "correct_index": 0,
        "explanation": "Absolute summability guarantees bounded inputs never integrate into unbounded runaway outputs.",
    },
    {
        "id": "sig_q9",
        "unit_id": "sig5-zplane",
        "question": "To build a razor-sharp 60 Hz hum notch filter with minimal distortion to nearby frequencies, where should you place conjugate Zeros and Poles in the Z-plane?",
        "options": [
            "Zeros right ON the unit circle at the 60 Hz angle (z = e^(±jω₀)), backed closely inside by stabilizing poles at the same angle (r ≈ 0.90).",
            "Poles outside |z| = 1.1 and zeros at z = 0.",
            "Poles right ON the unit circle at angle ω₀ and zero poles inside.",
            "Zero at z = +1 and pole at z = −1.",
        ],
        "correct_index": 0,
        "explanation": "Unit-circle zeros crush gain cleanly to zero at ω₀, while nearby inner poles pull the response swiftly back up to 0 dB just outside the notch.",
    },
    {
        "id": "sig_q10",
        "unit_id": "sig5-zplane",
        "question": "What distinguishes FIR (Finite Impulse Response) filters from recursive IIR filters regarding phase and stability?",
        "options": [
            "Symmetric FIR filters achieve exact linear phase (zero waveform phase smearing) and have only trivial z=0 poles so they are ALWAYS BIBO stable; IIR achieves steeper cutoffs with fewer taps via feedback poles.",
            "FIR filters oscillate explosively if input amplitude changes.",
            "IIR filters cannot compute low-pass shapes.",
            "FIR filters always require non-causal future inputs in real time.",
        ],
        "correct_index": 0,
        "explanation": "FIR trades higher tap counts for guaranteed stability and constant group delay; IIR trades non-linear phase and pole stability care for steep efficiency.",
    },
    {
        "id": "sig_q11",
        "unit_id": "sig6-2d-stft",
        "question": "In Short-Time Fourier Transform (STFT) spectrograms, what prevents one window length from giving pinpoint timing AND pinpoint frequency simultaneously?",
        "options": [
            "Gabor's Time–Frequency Uncertainty Principle (Δt · Δf ≥ 1 / 4π): narrowing the window sharpens time resolution while broadening frequency bins.",
            "Nyquist forbids spectrograms above 1 kHz.",
            "Complex phase wraps every 10 ms.",
            "Fast Fourier Transforms fail on odd window sizes.",
        ],
        "correct_index": 0,
        "explanation": "Compressing a packet in time inevitably stretches its Fourier bandwidth—motivating multi-resolution Wavelets.",
    },
    {
        "id": "sig_q12",
        "unit_id": "sig6-2d-stft",
        "question": "Why does masking out ONLY two tiny symmetric bright spikes away from center inside a photo's 2D k-space erase diagonal periodic stripes cleanly without blurring sharp foreground edges?",
        "options": [
            "A periodic sine stripe across the entire spatial photo concentrates into a single conjugate frequency pair in 2D k-space, leaving foreground edge harmonics untouched.",
            "k-space center holds only edge brightness.",
            "High frequencies represent stripes exclusively at (0, 0).",
            "2D FFT removes color channels automatically.",
        ],
        "correct_index": 0,
        "explanation": "Fourier duality maps broad global spatial periodicity into tightly localized frequency spikes, enabling surgical notch removal.",
    },
]

SIGNALS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "sig_rub1",
        "unit_id": "sig1-fourier",
        "topic": "Why Complex Phasors & Harmonics Sculpt Sound",
        "prompt": "Compare a Pure Sine, Square Wave (1/n odd), and Sawtooth Wave (1/n all) both aurally/structurally and explain why Gibbs ~9% ringing appears beside discontinuities.",
        "rubric_criteria": [
            "Distinguish odd-only 1/n square harmonics from all-integer 1/n sawtooth timbre",
            "Explain orthogonal sine/cosine projection and spectral centroid",
            "Explain Gibbs overshoot (~9% peak) from finite Fourier series truncation near jump steps",
        ],
        "model_answer": "A pure sine excites one harmonic (0% THD); adding odd 1/n partials creates a symmetrical hollow square, while adding even partials creates a bright asymmetric sawtooth ramp. Because square jumps require arbitrarily high frequencies, cutting the series at finite N leaves an irreducible ~9% Gibbs ringing horn right next to step edges.",
    },
    {
        "id": "sig_rub2",
        "unit_id": "sig2-dft-fft",
        "topic": "Anatomy of O(N log N) FFT Symmetry & Parseval Conservation",
        "prompt": "Explain how Cooley–Tukey exploits roots of unity to beat O(N²) DFT bottlenecks, and prove intuitively why energy stays identical across domains.",
        "rubric_criteria": [
            "Describe recursive even/odd sample splitting + twiddle symmetry ω_N^(k+N/2) = -ω_N^k",
            "Contrast O(N²) direct matrix cost vs O(N log N) butterfly recursion",
            "State Parseval's Theorem linking orthogonal basis rotation to squared norm preservation",
        ],
        "model_answer": "Splitting an N-point sequence into even and odd sub-sequences reveals shared twiddle evaluations across top and bottom frequencies via ω_N^(k+N/2) = -ω_N^k, cutting multiplications from N² down to (N/2)log2(N). Because complex exponentials form an orthogonal basis, the transform rotates vectors without stretching length, guaranteeing ∑|x[n]|² = (1/N)∑|X[k]|².",
    },
    {
        "id": "sig_rub3",
        "unit_id": "sig3-nyquist",
        "topic": "Defeating Wagon-Wheel Aliasing & Spectral Leakage",
        "prompt": "Explain why a 17 Hz wave sampled at 20 Hz becomes indistinguishable from 3 Hz once digitized—and contrast how analog anti-aliasing differs from Hann windowing.",
        "rubric_criteria": [
            "Compute folded alias frequency |f_sig - k*f_s| below f_s/2",
            "Explain why anti-aliasing MUST happen before the ADC sampler",
            "Distinguish sample-rate aliasing from finite-window spectral leakage solved by Hann/Blackman tapering",
        ],
        "model_answer": "Past Nyquist (f_s / 2 = 10 Hz), sample instants hit 17 Hz crests at the exact coordinates a 3 Hz wave passes through—permanently erasing high-frequency identity unless removed earlier by an analog low-pass anti-aliasing filter. Separately, slicing non-integer cycles in time creates sharp window edges that smear FFT bins unless tapered smoothly with Hann or Blackman windows.",
    },
    {
        "id": "sig_rub4",
        "unit_id": "sig4-lti-conv",
        "topic": "Convolution Theorem & Impulse Stability",
        "prompt": "Why does a single clap in a cathedral let DSP engineers apply that cathedral's exact acoustic echo to any dry vocal track via FFT?",
        "rubric_criteria": [
            "Identify the clap as a physical unit impulse yielding room impulse response h[n]",
            "Invoke LTI superposition + Convolution Theorem (x * h)[n] ↔ X[k]·H[k]",
            "State BIBO absolute summability requirement ∑|h[n]| < ∞",
        ],
        "model_answer": "A room acts approximately as an LTI system, so measuring its clap response yields h[n] cleanly. Because convolution in time maps to pointwise multiplication in frequency, FFT-multiplying any dry track X[k] by H[k] produces exact room acoustics in O(N log N) time—remaining BIBO stable because decaying echoes keep ∑|h[n]| finite.",
    },
    {
        "id": "sig_rub5",
        "unit_id": "sig5-zplane",
        "topic": "Sculpting Filters Geometrically on the Z-Plane",
        "prompt": "Explain how pole radius |p|, pole angle, and unit-circle zeros determine resonance, 60 Hz hum rejection, and BIBO stability on a single Z-plane diagram.",
        "rubric_criteria": [
            "Interpret |H(e^(jω))| geometrically as ratio of distances to zeros divided by distances to poles",
            "Explain notch placement (zero ON |z|=1, nearby inner pole restoring passband)",
            "Contrast |p| < 1 stability vs |p| ≥ 1 runaway exponential blowup in h[n]",
        ],
        "model_answer": "Walking along the unit circle e^(jω), filter gain equals the product of zero distances divided by pole distances: pinning zeros at ω₀ forces response to zero (surgical 60 Hz notch), while nearby poles inside |z| < 1 boost Q sharpness safely without divergence. Crossing |p| ≥ 1 places exponentially growing r^n modes in h[n], violating BIBO stability.",
    },
    {
        "id": "sig_rub6",
        "unit_id": "sig6-2d-stft",
        "topic": "Gabor Uncertainty & 2D k-Space Image Surgery",
        "prompt": "Compare Gabor's time–frequency trade-off in audio spectrograms against painting notch, low-pass, and high-pass masks directly on a 2D image's k-space.",
        "rubric_criteria": [
            "State Gabor uncertainty Δt·Δf ≥ 1/4π forcing window trade-offs in STFT",
            "Explain 2D k-space layout: center DC vs outer edge frequencies vs off-axis periodic spikes",
            "Contrast k-space notch stripe removal with low-pass denoising and high-pass edge extraction",
        ],
        "model_answer": "Just as narrowing an audio STFT window sharpens click timing at the cost of blurry pitch bins (Δt·Δf ≥ 1/4π), 2D Fourier space trades local spatial coordinates for global spatial waves. Periodic scanline stripes collapse into two isolated spikes in k-space (cured cleanly by a surgical notch), while center low-pass keeps smooth forms and outer high-pass isolates crisp edges.",
    },
]

SIGNALS_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "1822 · Joseph Fourier — Analytical Theory of Heat",
        "finding": "Showed arbitrary periodic functions decompose cleanly into orthogonal harmonic sine and cosine series.",
        "lesson": "Linear superposition transforms coupled differential physics into independent frequency modes.",
    },
    {
        "title": "1928 / 1949 · Nyquist & Shannon — Sampling Theorem",
        "finding": "Proved band-limited signals with max frequency f_max reconstruct losslessly from discrete snapshots whenever f_s > 2 f_max.",
        "lesson": "Analog sound and light bridge cleanly into digital bits without losing information below Nyquist.",
    },
    {
        "title": "1946 · Dennis Gabor — Time–Frequency Uncertainty",
        "finding": "Established the fundamental bound Δt · Δf ≥ 1/(4π) linking temporal sharpness to spectral bandwidth.",
        "lesson": "No single representation resolves both fleeting instants and exact pitches infinitely sharply.",
    },
    {
        "title": "1965 · Cooley & Tukey — Fast Fourier Transform",
        "finding": "Popularized O(N log N) divide-and-conquer radix-2 FFT butterfly factorization (earlier traced to Gauss in 1805).",
        "lesson": "Algorithmic symmetry turned Fourier math from theoretical insight into real-time audio, radar, and MRI.",
    },
    {
        "title": "1973–1975 · Lauterbur & Mansfield — MRI k-Space Reconstruction",
        "finding": "Used magnetic field gradients to sample human anatomy directly inside 2D/3D spatial Fourier space (k-space).",
        "lesson": "Capturing high-energy center k-space gives image contrast; outer k-space sharpens anatomical boundaries.",
    },
    {
        "title": "1992 · JPEG / MP3 — Psychoacoustic & DCT Compression",
        "finding": "Quantized visually/aurally masked frequency coefficients inside cosine transforms instead of storing raw pixels/samples.",
        "lesson": "Human perception acts as a perceptual filter bank—compression throws away what ears and eyes cannot resolve.",
    },
]

SIGNALS_LIBRARY: list[dict[str, str]] = [
    {
        "title": "The Scientist and Engineer's Guide to Digital Signal Processing",
        "author": "Steven W. Smith",
        "category": "Intuitive DSP Classic",
        "why": "Unmatched physical intuition for convolution, DFT/FFT, windowing, and recursive filter behavior.",
    },
    {
        "title": "Understanding Digital Signal Processing",
        "author": "Richard G. Lyons",
        "category": "Practical Engineering",
        "why": "Crystal-clear geometric explanations of aliasing, quadrature I/Q phasors, and Z-plane filters.",
    },
    {
        "title": "Discrete-Time Signal Processing",
        "author": "Alan V. Oppenheim & Ronald W. Schafer",
        "category": "Rigorous Reference",
        "why": "Gold-standard MIT reference covering LTI theory, Z-transforms, FFT structures, and filter stability.",
    },
    {
        "title": "Who Is Fourier? A Mathematical Adventure",
        "author": "Transnational College of LEX",
        "category": "Visual Story",
        "why": "Builds Fourier orthogonality and complex waves from zero prerequisites up to speech formants.",
    },
]

SIGNALS_GLOSSARY: list[dict[str, str]] = [
    {"term": "Fourier Series", "definition": "Representation of a periodic waveform as an orthogonal weighted sum of harmonic sinusoids."},
    {"term": "Euler Phasor", "definition": "Complex rotating unit vector e^(jωt) = cos(ωt) + j sin(ωt) acting as eigenfunction of LTI systems."},
    {"term": "Gibbs Phenomenon", "definition": "Persistent ~9% overshoot ripple flanking jump discontinuities in finite Fourier series approximations."},
    {"term": "Fast Fourier Transform (FFT)", "definition": "Divide-and-conquer algorithm computing the N-point DFT in O(N log N) operations instead of O(N²)."},
    {"term": "Parseval's Theorem", "definition": "Energy conservation between domains: summed squared time samples equal normalized summed squared frequency bins."},
    {"term": "Nyquist Rate", "definition": "Minimum lossless sample frequency f_s = 2·f_max required to avoid spectral folding overlap."},
    {"term": "Aliasing", "definition": "Irreversible folding of frequencies above f_s/2 down into lower phantom frequencies inside sampled data."},
    {"term": "Spectral Leakage", "definition": "Energy smearing across adjacent FFT bins caused by truncating non-integer wave cycles inside a finite block."},
    {"term": "Hann Window", "definition": "Raised-cosine taper reducing finite-block discontinuity sidelobes down to −31.5 dB."},
    {"term": "Impulse Response h[n]", "definition": "Output of an LTI system to a single unit spike δ[n], completely characterizing linear behavior."},
    {"term": "Convolution Theorem", "definition": "Time-domain sliding convolution (x * h)[n] equals frequency-domain pointwise product X[k]·H[k]."},
    {"term": "BIBO Stability", "definition": "Guaranteed bounded outputs for all bounded inputs, requiring ∑|h[n]| < ∞ (all causal poles strictly inside |z| < 1)."},
    {"term": "Z-Transform", "definition": "Complex-plane generalization of the DTFT mapping difference equations onto algebraic pole/zero ratios H(z)."},
    {"term": "Pole–Zero Plot", "definition": "Geometric map on the complex Z-plane where poles (×) amplify nearby frequencies and zeros (○) attenuate them."},
    {"term": "FIR vs IIR Filter", "definition": "Finite-Impulse feedforward filters guarantee linear phase and stability; Infinite-Impulse feedback filters achieve steeper cutoffs cheaply."},
    {"term": "STFT Spectrogram", "definition": "Sliding-window sequence of FFT slices visualizing how frequency spectra evolve over time."},
    {"term": "Gabor Uncertainty", "definition": "Fundamental resolution bound Δt·Δf ≥ 1/(4π) preventing simultaneous arbitrary sharpness in time and frequency."},
    {"term": "2D k-Space", "definition": "Two-dimensional spatial Fourier plane mapping global smooth brightness near center and fine stripes/edges toward outer edges."},
]

SIGNALS_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "h7apO7q16V0",
        "title": "The Fast Fourier Transform (FFT): Most Ingenious Algorithm Ever?",
        "channel": "Reducible",
        "focus": "Divide-and-Conquer Roots of Unity & O(N log N) Butterflies",
    },
    {
        "youtube_id": "_gCJHNBEdoc",
        "title": "Harmonic Polyrhythms Explained! [ AN's Bass Lessons #27 ]",
        "channel": "Adam Neely",
        "focus": "Harmonic Ratios, Audio Overtones & Rhythm Equivalence",
    },
    {
        "youtube_id": "KTzGBJPuJwM",
        "title": 'But why would light "slow down"? | Visualizing Feynman wave interference',
        "channel": "3Blue1Brown",
        "focus": "Phasor Superposition, Phase Delay & Linear Wave Interference",
    },
    {
        "youtube_id": "gXbThCXjZFM",
        "title": "Singular Value Decomposition (SVD): Overview",
        "channel": "Steve Brunton",
        "focus": "Orthogonal Modal Decompositions & Signal Compression",
    },
]

SIGNALS_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1 — Fourier Series & Harmonics
    {"id": "signals-srs-01", "unit_id": "sig1-fourier", "topic": "Fourier Orthogonality", "difficulty": "core", "card_type": "formula", "front": "Why do integer harmonics integrate smoothly to isolate one coefficient cleanly over a period?", "back": "Distinct integer sinusoids satisfy ∫ sin(mωt)·sin(nωt) dt = 0 for m ≠ n—forming an orthogonal vector basis so inner products project out one frequency independently.", "hint": "Orthogonal axes prevent crosstalk across harmonics.", "formula_or_smiles": "∫₀ᵀ cos(mωt)cos(nωt) dt = (T/2)·δ_mn"},
    {"id": "signals-srs-02", "unit_id": "sig1-fourier", "topic": "Square vs Sawtooth Harmonics", "difficulty": "core", "card_type": "concept", "front": "Contrast the harmonic spectra of a symmetrical Square Wave vs an asymmetric Sawtooth Wave.", "back": "A Square wave contains ONLY odd harmonics decaying as 1/n (1, 1/3, 1/5...). A Sawtooth contains ALL integers decaying as 1/n (1, 1/2, 1/3, 1/4...), sounding much brighter.", "hint": "Odd symmetry kills even harmonics.", "formula_or_smiles": "Square: odd 1/n · Saw: all integers 1/n"},
    {"id": "signals-srs-03", "unit_id": "sig1-fourier", "topic": "Euler Phasor Identity", "difficulty": "core", "card_type": "formula", "front": "Write Euler's formula and explain why DSP turns derivatives d/dt into simple multiplication.", "back": "e^(jωt) = cos(ωt) + j sin(ωt). Differentiating yields d/dt e^(jωt) = (jω)·e^(jωt), so phase rotates 90° and amplitude scales linearly by ω.", "hint": "Eigenfunction of linear calculus.", "formula_or_smiles": "e^(jωt) = cos(ωt) + j sin(ωt)"},
    {"id": "signals-srs-04", "unit_id": "sig1-fourier", "topic": "Gibbs Phenomenon", "difficulty": "core", "card_type": "trap", "front": "Does adding 10,000 Fourier harmonics completely erase the ~9% overshoot spike beside a square wave edge?", "back": "NO! The width of the spike narrows to zero, but peak overshoot converges stubbornly to ~8.9% (Wilbraham–Gibbs constant) of the jump height at every finite N.", "hint": "Pointwise overshoot stays ~9% regardless of N.", "formula_or_smiles": "Gibbs overshoot ≈ 8.95% of step jump"},
    {"id": "signals-srs-05", "unit_id": "sig1-fourier", "topic": "Spectral Centroid", "difficulty": "core", "card_type": "formula", "front": "What acoustic percept does the Spectral Centroid correlate with directly?", "back": "Perceived brightness/sharpness: the power-weighted average frequency (∑ f_k · |X_k|) / ∑ |X_k|. Boosting upper overtones raises brightness immediately.", "hint": "Center of mass of the magnitude spectrum.", "formula_or_smiles": "f_c = ∑(f_k · |X_k|) / ∑|X_k|"},
    {"id": "signals-srs-06", "unit_id": "sig1-fourier", "topic": "Closed Cylindrical Pipe", "difficulty": "deep", "card_type": "concept", "front": "Why does a reed clarinet suppress even harmonics cleanly below ~1.5 kHz compared to a flute or oboe?", "back": "Closed-open cylindrical acoustic boundary conditions support only quarter-wavelength odd standing modes (1, 3, 5, 7...), giving the hollow woody clarinet sound.", "hint": "Node at reed, antinode at bell -> odd integers only.", "formula_or_smiles": "f_n = (2n - 1) · c / (4L)"},

    # Unit 2 — DFT & FFT
    {"id": "signals-srs-07", "unit_id": "sig2-dft-fft", "topic": "FFT Complexity Breakthrough", "difficulty": "core", "card_type": "formula", "front": "For N = 65,536 audio samples, roughly how many× faster is Cooley–Tukey O(N log2 N) than direct O(N²) DFT?", "back": "65,536² ≈ 4.3 billion vs 65,536 × 16 ≈ 1 million—over 4,000× faster cleanly via divide-and-conquer butterfly symmetry!", "hint": "Compare N vs log2(N) = 16.", "formula_or_smiles": "Speedup ≈ N / log2(N) ≈ 4,096× at 64k"},
    {"id": "signals-srs-08", "unit_id": "sig2-dft-fft", "topic": "Twiddle Factor Symmetry", "difficulty": "deep", "card_type": "formula", "front": "Which exact property of N-th roots of unity lets Cooley–Tukey merge two N/2 sub-FFTs seamlessly?", "back": "Half-period negation ω_N^(k + N/2) = −ω_N^k and squaring ω_N^(2n) = ω_(N/2)^n turn duplicate half-spectrum terms into add/subtract butterflies.", "hint": "Opposite points on the unit circle simply negate.", "formula_or_smiles": "ω_N^(k + N/2) = -ω_N^k"},
    {"id": "signals-srs-09", "unit_id": "sig2-dft-fft", "topic": "Parseval's Energy Identity", "difficulty": "core", "card_type": "formula", "front": "State Parseval's Theorem linking time-domain energy to DFT bin magnitudes.", "back": "Total squared time amplitude ∑|x[n]|² equals (1/N)·∑|X[k]|²—proving the FFT conserves energy strictly across basis rotation.", "hint": "RMS energy stays identical.", "formula_or_smiles": "∑|x[n]|² = (1/N) ∑|X[k]|²"},
    {"id": "signals-srs-10", "unit_id": "sig2-dft-fft", "topic": "Real-Signal Conjugate Symmetry", "difficulty": "core", "card_type": "concept", "front": "Why do real-valued audio signals only display bins 0..N/2 in spectrum analyzers?", "back": "Because real inputs satisfy Hermitian symmetry X[N − k] = conj(X[k]), making bins above Nyquist N/2 redundant mirror images with identical magnitudes.", "hint": "Negative frequencies mirror positive ones.", "formula_or_smiles": "x[n] ∈ ℝ => X[N - k] = X*[k]"},
    {"id": "signals-srs-11", "unit_id": "sig2-dft-fft", "topic": "FFT Bin Frequency Spacing", "difficulty": "core", "card_type": "formula", "front": "At sample rate f_s = 48,000 Hz and FFT size N = 1,024, how many Hz wide is each FFT bin?", "back": "Δf = f_s / N = 48,000 / 1,024 ≈ 46.875 Hz per bin. Only increasing observation duration T = N/f_s (NOT zero-padding alone!) sharpens true pitch separation.", "hint": "Δf = 1 / observation_time.", "formula_or_smiles": "Δf = f_s / N = 1 / T_window"},
    {"id": "signals-srs-12", "unit_id": "sig2-dft-fft", "topic": "Zero-Padding Trap", "difficulty": "deep", "card_type": "trap", "front": "Does zero-padding a 10 ms recording out to 100 ms increase true frequency resolution to separate two tight tones?", "back": "NO! Zero-padding interpolates denser visual points along the SAME smeared main lobe; true two-tone separation still requires longer actual signal duration T.", "hint": "Interpolation vs real resolution.", "formula_or_smiles": "True resolution ≈ f_s / N_actual"},

    # Unit 3 — Nyquist & Windowing
    {"id": "signals-srs-13", "unit_id": "sig3-nyquist", "topic": "Nyquist–Shannon Theorem", "difficulty": "core", "card_type": "formula", "front": "State the exact Nyquist–Shannon criterion guaranteeing lossless reconstruction of band-limited signals.", "back": "Sample frequency f_s MUST strictly exceed 2 · f_max (Nyquist frequency f_N = f_s / 2). Sampling at exact 2·f_max misses zero-crossings if phase hits nodes.", "hint": "Strictly > 2× highest frequency.", "formula_or_smiles": "f_s > 2 · f_max (f_Nyquist = f_s / 2)"},
    {"id": "signals-srs-14", "unit_id": "sig3-nyquist", "topic": "Aliasing Folding Formula", "difficulty": "core", "card_type": "formula", "front": "Compute the perceived digital frequency when f_sig = 35 Hz is sampled at f_s = 40 Hz.", "back": "f_alias = |f_sig − round(f_sig / f_s)·f_s| = |35 − 40| = 5 Hz—folding downward below the 20 Hz Nyquist limit!", "hint": "Distance to nearest integer multiple of f_s.", "formula_or_smiles": "f_alias = |f_sig - k·f_s| ∈ [0, f_s/2]"},
    {"id": "signals-srs-15", "unit_id": "sig3-nyquist", "topic": "Anti-Aliasing Hardware Rule", "difficulty": "core", "card_type": "trap", "front": "Once a noisy mic signal aliases 28 kHz ultrasonic hiss down to 16 kHz inside a 44.1 kHz WAV file, can software EQ delete ONLY the alias without touching 16 kHz?", "back": "NO! Once aliased onto 16 kHz samples, the phantom wave is mathematically identical to genuine 16 kHz audio. Analog low-pass filtering MUST occur BEFORE the ADC sampler.", "hint": "Aliasing destroys origin identity permanently.", "formula_or_smiles": "Analog LPF -> ADC Sampler -> Digital DSP"},
    {"id": "signals-srs-16", "unit_id": "sig3-nyquist", "topic": "Rectangular Sidelobe Leakage", "difficulty": "core", "card_type": "concept", "front": "Why does chopping a steady 6.4 Hz tone cleanly inside a 1-second Rectangular buffer produce −13.3 dB sidelobe skirts everywhere?", "back": "The periodic extension of the 1-second block has a sudden jump between t=1 and t=0; its sinc-shaped window transform smears peak energy across adjacent bins.", "hint": "Sudden wrap-around jump creates broad sinc skirts.", "formula_or_smiles": "Rect window peak sidelobe = -13.3 dB"},
    {"id": "signals-srs-17", "unit_id": "sig3-nyquist", "topic": "Hann vs Blackman Windows", "difficulty": "core", "card_type": "formula", "front": "Compare sidelobe attenuation across Rectangular, Hann, and Blackman tapers.", "back": "Rectangular: −13.3 dB (sharpest main lobe, worst leakage). Hann: −31.5 dB (general audio workhorse). Blackman: −58.1 dB (wide main lobe, elite dynamic range).", "hint": "Smoothness suppresses sidelobes rapidly.", "formula_or_smiles": "Rect −13.3 dB | Hann −31.5 dB | Blackman −58.1 dB"},
    {"id": "signals-srs-18", "unit_id": "sig3-nyquist", "topic": "44.1 kHz CD Audio Origin", "difficulty": "core", "card_type": "concept", "front": "Why did CD audio pick 44,100 Hz rather than 40,000 Hz for 20 kHz human hearing?", "back": "Nyquist demands >40 kHz; the extra 4.1 kHz guard band gives physical analog anti-aliasing filters transition room to drop smoothly past 20 kHz without distorting audible highs.", "hint": "Analog brick-wall filters do not exist.", "formula_or_smiles": "20 kHz passband + 2.05 kHz guard -> 44.1 kHz"},

    # Unit 4 — LTI & Convolution
    {"id": "signals-srs-19", "unit_id": "sig4-lti-conv", "topic": "Unit Impulse Characterization", "difficulty": "core", "card_type": "concept", "front": "Why does knowing ONE impulse response h[n] determine an LTI system's reaction to EVERY conceivable input signal?", "back": "Any discrete input x[n] is literally a weighted sum of shifted spikes ∑ x[k]·δ[n−k]. Linearity + Time-Invariance guarantees output equals ∑ x[k]·h[n−k].", "hint": "Decompose input into spikes, scale, shift, sum.", "formula_or_smiles": "y[n] = ∑ x[k] · h[n - k] = (x * h)[n]"},
    {"id": "signals-srs-20", "unit_id": "sig4-lti-conv", "topic": "Convolution Theorem", "difficulty": "core", "card_type": "formula", "front": "Translate time-domain convolution y = x * h into Fourier space.", "back": "Pointwise multiplication: Y(ω) = X(ω) · H(ω)! And vice-versa: multiplying by a time window x·w convolves spectra X * W.", "hint": "Convolution <-> Multiplication duality.", "formula_or_smiles": "(x * h)[n] <==> X[k] · H[k]"},
    {"id": "signals-srs-21", "unit_id": "sig4-lti-conv", "topic": "BIBO Stability Criterion", "difficulty": "core", "card_type": "formula", "front": "State the exact impulse-response sum test guaranteeing an LTI filter never explodes on bounded inputs.", "back": "∑ |h[n]| < ∞ (absolute summability). If tail echoes decay slower than 1/n (or grow exponentially), a bounded step or sign-matched input blows up output!", "hint": "Unit-step boundedness test uses |h[n]|.", "formula_or_smiles": "BIBO Stable <==> ∑_{-∞}^{∞} |h[n]| < ∞"},
    {"id": "signals-srs-22", "unit_id": "sig4-lti-conv", "topic": "Linear vs Circular Convolution", "difficulty": "deep", "card_type": "trap", "front": "When accelerating convolution via N-point FFT multiplication X[k]·H[k], what trap happens if N < L_x + L_h − 1?", "back": "Circular wrap-around aliasing! Tail outputs wrap onto the front of the buffer unless both signals are zero-padded at least to L_x + L_h − 1.", "hint": "DFT assumes periodic wrap-around.", "formula_or_smiles": "Need N_fft >= len(x) + len(h) - 1"},
    {"id": "signals-srs-23", "unit_id": "sig4-lti-conv", "topic": "Causality Condition", "difficulty": "core", "card_type": "concept", "front": "What does causal physical realizability enforce on an LTI impulse response h[n]?", "back": "h[n] = 0 for every n < 0—a real-time speaker or circuit cannot start echoing before the clap happens at n = 0!", "hint": "Zero response before t = 0.", "formula_or_smiles": "Causal <==> h[n] = 0 for all n < 0"},
    {"id": "signals-srs-24", "unit_id": "sig4-lti-conv", "topic": "Acoustic Reverb as h[n]", "difficulty": "core", "card_type": "concept", "front": "How do audio engineers bottle the sound of Sydney Opera House cleanly into one digital plugin?", "back": "By recording a flat sine-sweep or sharp starter-pistol impulse inside the empty hall, deconvolving to isolate h[n], and convolving dry tracks with h[n].", "hint": "Impulse response = acoustic fingerprint.", "formula_or_smiles": "Dry Vocal * Hall h[n] = Live Reverb"},

    # Unit 5 — Z-Transform & Filters
    {"id": "signals-srs-25", "unit_id": "sig5-zplane", "topic": "Unit Circle Frequency Walk", "difficulty": "core", "card_type": "formula", "front": "How does evaluating H(z) around z = e^(jω) generate the filter's Bode magnitude & phase response?", "back": "Setting |z| = 1 maps ω = 0 to DC (z=+1), ω = π/2 to quarter-rate (z=+j), and ω = π to Nyquist (z=−1); |H(e^(jω))| equals product of zero-vector lengths divided by pole-vector lengths.", "hint": "Rubber sheet tent raised at poles, pinned to zero at zeros.", "formula_or_smiles": "|H(e^(jω))| = ∏|e^(jω) - z_i| / ∏|e^(jω) - p_k|"},
    {"id": "signals-srs-26", "unit_id": "sig5-zplane", "topic": "Causal Pole Stability Rule", "difficulty": "core", "card_type": "concept", "front": "Looking strictly at a Z-plane diagram of a causal IIR filter, how do you verify stability in half a second?", "back": "Every pole (`×`) MUST sit strictly inside the unit circle (|p| < 1). Poles ON |z|=1 oscillate undamped forever; poles outside |z| > 1 explode exponentially.", "hint": "Poles decide stability; zeros never break stability.", "formula_or_smiles": "Causal Stable <==> all poles |p_k| < 1"},
    {"id": "signals-srs-27", "unit_id": "sig5-zplane", "topic": "Conjugate Pair Constraint", "difficulty": "deep", "card_type": "concept", "front": "Why do off-axis poles and zeros in real-coefficient audio filters ALWAYS move in mirror-image conjugate pairs?", "back": "Because complex roots of a real-coefficient polynomial a0 + a1 z^-1 + a2 z^-2 = 0 must appear symmetrically at r·e^(±jθ) so imaginary output components cancel cleanly!", "hint": "Complex conjugates keep outputs strictly real.", "formula_or_smiles": "p_{1,2} = r · e^(±jθ) => real coefficients"},
    {"id": "signals-srs-28", "unit_id": "sig5-zplane", "topic": "Surgical 60 Hz Notch Pair", "difficulty": "core", "card_type": "concept", "front": "In a 60 Hz hum notch filter, why pair a unit-circle zero at ω₀ with an inner pole RIGHT BEHIND it at r=0.90?", "back": "Without the pole, the zero creates a wide sloppy dip hurting neighboring bass notes; the inner pole pushes gain cleanly right back up to 0 dB immediately beside 60 Hz!", "hint": "Zero kills 60 Hz; nearby pole guards neighboring frequencies.", "formula_or_smiles": "z_zero = e^(±jω₀), p_pole = 0.90·e^(±jω₀)"},
    {"id": "signals-srs-29", "unit_id": "sig5-zplane", "topic": "FIR Linear Phase Advantage", "difficulty": "deep", "card_type": "concept", "front": "Why do mastering equalizers and digital comms often prefer symmetric FIR filters over sharper IIR filters?", "back": "Symmetric FIR coefficients delay ALL frequencies by the exact same sample count (constant group delay / linear phase), preserving transient pulse shapes without phase smearing.", "hint": "Recursive IIR feedback shifts phases unequally across cutoff knees.", "formula_or_smiles": "Symmetric h[n] = h[M-1-n] => Linear Phase"},
    {"id": "signals-srs-30", "unit_id": "sig5-zplane", "topic": "DC vs Nyquist Zeros", "difficulty": "core", "card_type": "concept", "front": "Instantly classify a filter placing its zero at z = +1 vs z = −1.", "back": "z = +1 (angle 0°) zeroes DC 0 Hz -> High-Pass filter! z = −1 (angle 180°) zeroes Nyquist f_s/2 -> Low-Pass filter!", "hint": "+1 = 0 Hz, -1 = Nyquist max frequency.", "formula_or_smiles": "z=+1 -> HPF (DC=0) | z=-1 -> LPF (Nyq=0)"},

    # Unit 6 — STFT & 2D Image FFT
    {"id": "signals-srs-31", "unit_id": "sig6-2d-stft", "topic": "Gabor Uncertainty Bound", "difficulty": "core", "card_type": "formula", "front": "State Gabor's Time–Frequency Uncertainty Principle governing audio spectrograms.", "back": "Δt · Δf ≥ 1 / (4π). Making STFT windows shorter improves transient click timing Δt while inevitably widening pitch frequency blur Δf.", "hint": "Exact mathematical sibling of Heisenberg's quantum bound.", "formula_or_smiles": "Δt · Δf >= 1 / (4π)"},
    {"id": "signals-srs-32", "unit_id": "sig6-2d-stft", "topic": "Constant-Q / Wavelet Intuition", "difficulty": "deep", "card_type": "concept", "front": "How do Wavelets fix fixed-window STFT weakness across low bass vs high cymbals?", "back": "Wavelets stretch long windows at low frequencies (tight Δf pitch resolution) and automatically shrink short windows at high frequencies (tight Δt transient timing).", "hint": "Adaptive scale vs one rigid STFT box.", "formula_or_smiles": "CWT uses scaled mother wavelet ψ((t-b)/a)"},
    {"id": "signals-srs-33", "unit_id": "sig6-2d-stft", "topic": "2D k-Space Center vs Edge", "difficulty": "core", "card_type": "concept", "front": "In a centered 2D FFT (k-space) spectrum of an image, what physical visual features live at the center vs the corners?", "back": "Center (0, 0) encodes average DC brightness and broad smooth gradients; outer edges encode fine textures, salt-and-pepper noise, and razor-sharp geometric boundaries.", "hint": "Center = broad contrast; Perimeter = sharp edges & noise.", "formula_or_smiles": "Center (0,0) = DC/Contrast · Outer = Edges/Noise"},
    {"id": "signals-srs-34", "unit_id": "sig6-2d-stft", "topic": "k-Space Stripe Surgery", "difficulty": "core", "card_type": "concept", "front": "Why do diagonal interference lines spanning an entire photo turn into only TWO symmetric dots in 2D k-space?", "back": "Because a pure 2D spatial sinusoid cos(k_x x + k_y y) has non-zero Fourier weight ONLY at ±(k_x, k_y)—painting out just those two points heals the entire spatial photo!", "hint": "Broad periodic waves in x,y -> isolated spikes in kx,ky.", "formula_or_smiles": "Stripe wave cos(k·r) -> 2 dots at ±k"},
    {"id": "signals-srs-35", "unit_id": "sig6-2d-stft", "topic": "High-Pass Edge Detection", "difficulty": "core", "card_type": "concept", "front": "What happens visually to a photo if you zero out the inner low-frequency disk of its 2D k-space and invert?", "back": "Flat shaded surfaces drop to black while sharp step edges glow brightly—a zero-phase 2D high-pass edge detector!", "hint": "Remove DC & broad gradients -> only edges survive.", "formula_or_smiles": "Mask center |k| < R -> Edge Extraction"},
    {"id": "signals-srs-36", "unit_id": "sig6-2d-stft", "topic": "Separable 2D FFT Speedup", "difficulty": "deep", "card_type": "formula", "front": "How does computing a 2D FFT over an N × N image avoid an O(N⁴) bottleneck?", "back": "Separability: run 1D FFTs across all N rows, then run 1D FFTs down all N columns—totalling 2N · (N log N) = O(N² log N) operations!", "hint": "1D rows then 1D columns.", "formula_or_smiles": "FFT2D(I) = FFT_cols(FFT_rows(I))"},
]


def get_full_signals_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "signals",
        "title": "Signal Processing, DSP & Acoustics",
        "subtitle": "WebAudio Fourier Spectrograms, Nyquist Aliasing, Z-Plane Pole–Zero Filters & 2D FFT Denoising",
        "units": SIGNALS_UNITS,
        "labs": SIGNALS_LABS,
        "fourier_presets": FOURIER_PRESETS,
        "nyquist_presets": NYQUIST_PRESETS,
        "filter_presets": FILTER_PRESETS,
        "fft2d_presets": FFT2D_PRESETS,
        "quiz_questions": SIGNALS_QUIZ_QUESTIONS,
        "rubric_challenges": SIGNALS_RUBRIC_CHALLENGES,
        "srs_cards": SIGNALS_SRS_CARDS,
        "landmarks": SIGNALS_LANDMARKS,
        "library": SIGNALS_LIBRARY,
        "glossary": SIGNALS_GLOSSARY,
        "related_videos": SIGNALS_RELATED_VIDEOS,
    }
