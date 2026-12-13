import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { MusicLabAction } from "../../core/types";

export const MUSIC_CODEX_CHAPTERS: CodexChapter<MusicLabAction>[] = [
  {
    id: "mus-ch-1",
    unitId: "mus1-harmonics",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Harmonic Series & Why Instruments Have Timbre",
    subtitle: "Integer Overtones $f_n = n f_0$ Sculpt Waveforms & Tone Color",
    accent: "#d946ef",
    readMinutes: 5,
    hook: "Play A4 (`440 Hz`) on a flute, a violin, and a clarinet at identical loudness. Every listener spots the difference in half a second—so what differs when pitch is identical?",
    keyTakeaway:
      "Real strings and pipes vibrate at **all integer multiples** $f_n = n \\cdot f_0$. Their relative amplitudes shift the **Spectral Centroid** and sculpt timbre—for example, a closed clarinet tube boosts odd harmonics `(1, 3, 5...)`!",
    labId: "mlab-1-timbre",
    labTitle: "Lab 1: Overtone Synth",
    featuredDemoId: "music-harmonics",
    featuredDemoLabel: "Sculpt Sine → Clarinet → Sawtooth Harmonics Live",
    sections: [
      {
        id: "mus1-overtones",
        heading: "1. Fourier Recipes of Everyday Instruments",
        body: "Any repeating vibration decomposes cleanly into sine partials:\n\n$$y(t) = \\sum_{n=1}^{8} A_n \\sin(2\\pi n f_0 t)$$\n\n- **Pure Sine (`A1 = 1`):** Flute-like softness with minimal upper partials.\n- **Odd-Only Square (`1, 1/3, 1/5, 1/7`):** Closed clarinet bore suppresses even multiples `(2f0, 4f0)`.\n- **All-Harmonic Sawtooth (`1/n`):** Bowed violin/brass richness with bright upper edges.",
        callout: {
          kind: "analogy",
          title: "Pitch = Bass Driver, Timbre = Harmonic Fingerprint",
          body: "Fundamental f₀ chooses the step on the musical ladder; the overtone mix acts like spices deciding whether it tastes like velvet flute or brass trumpet.",
        },
        links: [
          { label: "Open Harmonic Synth Lab", description: "Slide 8 overtone harmonics & hear composite waveforms", kind: "sandbox", action: { tab: "wave-lab", wavePreset: "saw" } },
        ],
      },
    ],
  },
  {
    id: "mus-ch-2",
    unitId: "mus2-intervals",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Intervals & Just Intonation vs. 12-TET",
    subtitle: "Simple Ratios (3:2, 5:4) vs. the Equal-Tempered Compromise",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "Stack twelve pure 3:2 fifths (`C -> G -> D -> ... -> B#`). Why does `B#` fail to land back on clean `C`—forcing modern pianos to intentionally 'mistune' almost every chord?",
    keyTakeaway:
      "Because $(3/2)^{12} = 129.746$ overshoots $2^7 = 128$ (the **Pythagorean Comma**), **12-TET** shrinks every semitone uniformly to $f_k = f_0 \\cdot 2^{k/12}$, stretching Major 3rds sharp by `+13.7 cents`!",
    labId: "mlab-2-temperament",
    labTitle: "Lab 2: Catch Acoustic Beats",
    sections: [
      {
        id: "mus2-beats",
        heading: "1. Why Out-of-Tune Notes Wobble",
        body: "When two tones sit close together—such as a pure `5:4` Major 3rd vs 12-TET's wider `2^(4/12)`—their waves drift in and out of phase at beat rate:\n\n$$f_{\\text{beat}} = |f_{\\text{ET}} - f_{\\text{just}}|$$\n\nBarbershop quartets and violins instinctively bend the Major 3rd down ~14 cents until those amplitude wobbles vanish completely!",
        callout: {
          kind: "rule",
          title: "1,200 Cents = 1 Octave",
          body: "100 cents = 1 equal-tempered semitone. Under 3 cents error feels locked; +14 cents produces warm shimmer on sustained chords.",
        },
        links: [
          { label: "Compare Just vs 12-TET Beats", description: "Inspect exact cents offset and beating wave envelope", kind: "sandbox", action: { tab: "chord-lab", semitones: 4 } },
        ],
      },
    ],
  },
  {
    id: "mus-ch-3",
    unitId: "mus3-chords",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Chords, Tension & Smooth Voice Leading",
    subtitle: "Why Dominant 7th Tritones Aches to Step Home Into Tonic Triads",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "Play `G–B–D–F` (`G7`) on a piano and pause right there. Almost every human ear feels an unfinished itch until `B -> C` and `F -> E` click home.",
    keyTakeaway:
      "Moving the 3rd by one semitone separates bright **Major (`0-4-7`)** from shadowed **Minor (`0-3-7`)**. Adding `b7` builds a `6`-semitone **Tritone** inside `V7` seeking minimal half-step resolution!",
    labId: "mlab-3-chords",
    labTitle: "Lab 3: Chord Tension",
    sections: [
      {
        id: "mus3-voicing",
        heading: "1. Minimal Motion Creates Harmonic Gravity",
        body: "- **Major Triad (`0, 4, 7`):** Overtones align inside `4:5:6` ratios.\n- **Dominant 7th (`0, 4, 7, 10`):** Embeds unstable tritone (`4 -> 10`, `B <-> F`), driving `V -> I` cadences.\n- **Suspended 4th (`0, 5, 7`):** Replaces the 3rd temporarily to create open anticipation.",
        links: [
          { label: "Audition Chords in Chord Lab", description: "Compare Major, Minor, Dom7 & Sus4 intervals live", kind: "sandbox", action: { tab: "chord-lab", chordId: "dom7" } },
        ],
      },
    ],
  },
  {
    id: "mus-ch-4",
    unitId: "mus4-scales",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Scales, Modes & Key Brightness Order",
    subtitle: "How 7 Rotations Turn One White-Key Collection Into 7 Moods",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "Use only the white piano keys (`C D E F G A B`), yet center every phrase on `D` or `F` instead of `C`. Why does the entire emotional color flip instantly?",
    keyTakeaway:
      "Rotating tonic center reorders step sizes around home: **Lydian (`#4`)** shines brightest, **Ionian** anchors standard Major, **Dorian (`b3, 6, b7`)** drives minor groove, and **Phrygian (`b2`)** sounds tense.",
    labId: "mlab-4-modes",
    labTitle: "Lab 4: Mode Brightness",
    sections: [
      {
        id: "mus4-penta",
        heading: "1. Why Pentatonics Never Clash",
        body: "Dropping the two half-step tritone notes (`F` and `B` in C Major) leaves the **5-note Pentatonic scale (`C-D-E-G-A`)**—eliminating sharp dissonant clashes cleanly.",
        links: [
          { label: "Open Mode & Chord Reference", description: "Browse interval alterations in Atlas", kind: "atlas", action: { tab: "atlas", atlasSection: "chords" } },
        ],
      },
    ],
  },
  {
    id: "mus-ch-5",
    unitId: "mus5-rhythm",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Polyrhythm & Euclidean Grooves E(k, n)",
    subtitle: "Bjorklund's Remainder Algorithm Inside Cuban, African & Electronic Beats",
    accent: "#14b8a6",
    readMinutes: 5,
    hook: "How do traditional rhythms in Cuba, West Africa, Turkey, and modern synths all converge independently onto `3+3+2` and `2+2+3` shapes?",
    keyTakeaway:
      "Distributing `k` accents maximally evenly across `n` discrete grid steps via Euclid's GCD generates timeless grooves like **Tresillo `E(3,8)`** and **3-against-4** polyrhythms realigning every $\\text{LCM}(a,b)$!",
    labId: "mlab-5-euclidean",
    labTitle: "Lab 5: Euclidean Wheel",
    sections: [
      {
        id: "mus5-euclid",
        heading: "1. Even Division Over Discrete Grids",
        body: "Since `8` does not divide cleanly by `3`, spreading 3 hits evenly produces intervals `3 - 3 - 2` (`[1,0,0,1,0,0,1,0]`). Layering `E(3,12)` over `E(4,12)` creates classic `3:4` hemiola realigning every `LCM(3,4) = 12` steps.",
        links: [
          { label: "Spin the Euclidean Rhythm Wheel", description: "Watch 3:8 Tresillo and 3:4 Hemiola circles lock live", kind: "sandbox", action: { tab: "rhythm-lab", rhythmPreset: "tresillo" } },
        ],
      },
    ],
  },
  {
    id: "mus-ch-6",
    unitId: "mus6-acoustics",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Acoustics, Decibels & Standing Room Modes",
    subtitle: "Logarithmic Loudness $10\\log_{10}(P/P_0)$ & Bass Wall Resonance",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "If one `50W` guitar speaker isn't loud enough and you add a second identical `50W` cab (`100W` total), why does your ear barely notice +3 dB instead of 'twice as loud'?",
    keyTakeaway:
      "Human hearing is logarithmic: $L_{\\text{dB}} = 10 \\log_{10}(P_2 / P_1)$. Doubling watts adds only **+3 dB**, whereas feeling *twice as loud* (`+10 dB`) takes **10x acoustic power**!",
    labId: "mlab-6-acoustics",
    labTitle: "Lab 6: Room Physics",
    sections: [
      {
        id: "mus6-modes",
        heading: "1. Bedroom Bass Peaks vs. Treble Clarity",
        body: "At room length $L$, bass wavelengths matching $f_n = n c / (2L)$ bounce back in phase and pile into booming **standing room modes** ($c \\approx 343\\,\\text{m/s}$).",
        links: [
          { label: "Check Acoustics Formulas in Atlas", description: "Compare dB scaling & axial room frequencies", kind: "atlas", action: { tab: "atlas", atlasSection: "acoustics" } },
        ],
      },
    ],
  },
];
