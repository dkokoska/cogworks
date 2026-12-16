"""Curriculum units, guided labs, quiz bank, rubric challenges, atlas, glossary & SRS cards for Music Theory & Acoustics."""

from __future__ import annotations

from typing import Any

MUSIC_UNITS: list[dict[str, Any]] = [
    {
        "id": "mus1-harmonics",
        "code": "Unit 1",
        "title": "Harmonic Series & Timbre",
        "subtitle": "Why Violin, Flute & Clarinet Sound Worlds Apart Playing the Same Note",
        "duration_min": 20,
        "accent": "#d946ef",
        "description": "Strings and air columns vibrate in integer multiples f0, 2f0, 3f0... Wave shape and timbre come directly from overtone amplitudes.",
        "key_concepts": ["Fundamental f0", "Overtones", "Spectral Centroid", "Odd vs All Harmonics", "Fourier Synthesis"],
    },
    {
        "id": "mus2-intervals",
        "code": "Unit 2",
        "title": "Intervals & Just vs. 12-TET",
        "subtitle": "Integer Frequency Ratios vs. the 2^(1/12) Keyboard Compromise",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": "Simple ratios like 3:2 (fifth) and 5:4 (major third) lock into smooth waveforms—yet 12-TET slightly detunes them so every key works.",
        "key_concepts": ["Octave 2:1", "Fifth 3:2", "Just Major 3rd 5:4", "Pythagorean Comma", "12-TET Cents Offset"],
    },
    {
        "id": "mus3-chords",
        "code": "Unit 3",
        "title": "Chords, Tension & Voice Leading",
        "subtitle": "Triads, Dominant 7th Tritones & Smooth Semitone Resolution",
        "duration_min": 22,
        "accent": "#8b5cf6",
        "description": "Harmonic gravity arises when unstable dissonances (like the 45:32 tritone inside V7) resolve smoothly by step into tonic chord tones.",
        "key_concepts": ["Major vs Minor Triad", "Dominant 7th Tension", "Tritone Resolution", "Leading Tone", "Minimal Voice Motion"],
    },
    {
        "id": "mus4-scales",
        "code": "Unit 4",
        "title": "Scales, Modes & Key Signatures",
        "subtitle": "Stacking Fifths Into 7-Note Diatonic Sets & Emotional Brightness",
        "duration_min": 18,
        "accent": "#6366f1",
        "description": "Every Western mode shares the same W-W-H-W-W-W-H interval wheel rotated to a different home note, ranking from bright Lydian to dark Locrian.",
        "key_concepts": ["Circle of Fifths", "Ionian & Dorian", "Lydian Brightness", "Minor Pentatonic", "Modal Rotation"],
    },
    {
        "id": "mus5-rhythm",
        "code": "Unit 5",
        "title": "Polyrhythm & Euclidean Grooves",
        "subtitle": "Maximal Beat Spacing Across World Music Using Euclid's GCD",
        "duration_min": 20,
        "accent": "#14b8a6",
        "description": "Spreading k hits as evenly as possible over n steps generates Cuban tresillo (3/8), West African timelines (5/12), and 3:2 hemiola.",
        "key_concepts": ["Euclidean E(k,n)", "Tresillo E(3,8)", "3:2 Hemiola", "Cycle LCM", "Syncopation"],
    },
    {
        "id": "mus6-acoustics",
        "code": "Unit 6",
        "title": "Acoustics, Decibels & Room Resonance",
        "subtitle": "Logarithmic Loudness, Fletcher–Munson Curves & Standing Modes",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": "Human ears perceive pressure and pitch logarithmically: doubling acoustic power adds +3 dB while +10 dB feels roughly twice as loud.",
        "key_concepts": ["Decibel Log Scale", "+3 dB vs +10 dB", "Room Standing Modes", "RT60 Reverb", "Equal-Loudness Contours"],
    },
]

MUSIC_LABS: list[dict[str, Any]] = [
    {
        "id": "mlab-1-timbre",
        "unit_id": "mus1-harmonics",
        "title": "Lab 1 · Sculpt Overtone Timbre",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Compare Sine, Triangle, Clarinet-odd, and Sawtooth overtone recipes on a composite waveform.",
        "steps": [
            {"id": "ml1-s1", "title": "Isolate the Sine Fundamental", "instruction": "Load Sine Wave in the Harmonic Synth Lab so only 1f0 contributes.", "intuition": "A single sinusoid has zero harmonics and a dark spectral centroid.", "takeaway": "Brightness requires upper overtones above f0.", "action": {"tab": "wave-lab", "wavePreset": "sine"}},
            {"id": "ml1-s2", "title": "Inspect Sawtooth Full Spectrum", "instruction": "Switch to Sawtooth (1/n falloff) and compare spectral centroid shift.", "intuition": "All integer multiples create brassy/string richness and sharp edges.", "takeaway": "Time-domain sharp corners correlate directly with high-frequency energy.", "action": {"tab": "wave-lab", "wavePreset": "saw"}},
            {"id": "ml1-s3", "title": "Switch to Odd-Only Clarinet Tube", "instruction": "Load Square / Clarinet (odd harmonics only) and hear hollow woodwind character.", "intuition": "Closed cylindrical tubes suppress 2f0, 4f0, 6f0 even harmonics.", "takeaway": "Instrument geometry filters specific integer partials.", "action": {"tab": "wave-lab", "wavePreset": "square"}},
        ],
    },
    {
        "id": "mlab-2-temperament",
        "unit_id": "mus2-intervals",
        "title": "Lab 2 · Catch 12-TET Acoustic Beats",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Measure why a keyboard's Major 3rd beats slightly faster than a pure 5:4 vocal chord.",
        "steps": [
            {"id": "ml2-s1", "title": "Compare Pure 3:2 Perfect Fifth", "instruction": "Select Perfect 5th (7 semitones) in Interval & Chord Lab.", "intuition": "12-TET misses 3:2 by under 2 cents—practically imperceptible slow beating.", "takeaway": "Perfect 5ths survive 12-TET almost unharmed.", "action": {"tab": "chord-lab", "semitones": 7}},
            {"id": "ml2-s2", "title": "Test Major 3rd (+13.7 Cents Error)", "instruction": "Select Major 3rd (4 semitones) and read the cents and beat rate.", "intuition": "Equal temperament stretches M3 sharp by +13.7 cents vs exact 5:4.", "takeaway": "A cappella choirs instinctively flatten M3 back toward pure 5:4!", "action": {"tab": "chord-lab", "semitones": 4}},
            {"id": "ml2-s3", "title": "Explore Unstable Tritone Tension", "instruction": "Select Tritone (6 semitones) to inspect complex beating.", "intuition": "High-ratio intervals create rapid amplitude modulation our ear reads as urgency.", "takeaway": "Tension drives harmonic motion toward lower-ratio intervals.", "action": {"tab": "chord-lab", "semitones": 6}},
        ],
    },
    {
        "id": "mlab-3-chords",
        "unit_id": "mus3-chords",
        "title": "Lab 3 · Triad & Seventh Tension",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Contrast bright Major, shadowed Minor, and tense Dominant 7th harmonies.",
        "steps": [
            {"id": "ml3-s1", "title": "Audition Major vs Minor", "instruction": "Flip Major vs Minor triad buttons in Chord Lab.", "intuition": "Shifting just the 3rd by one semitone changes ratio simplicity (4:5:6 vs 10:12:15).", "takeaway": "One semitone transforms emotional color via overtone alignment.", "action": {"tab": "chord-lab", "chordId": "major"}},
            {"id": "ml3-s2", "title": "Hear the Dominant 7th Pull", "instruction": "Select Dominant 7th to stack the embedded tritone between 3rd and b7th.", "intuition": "Two notes sit 6 semitones apart aching to step inward/outward onto Tonic.", "takeaway": "Voice leading resolves tension cleanly by minimum distance.", "action": {"tab": "chord-lab", "chordId": "dom7"}},
            {"id": "ml3-s3", "title": "Neutralize with Sus4", "instruction": "Try Sus4 to remove both Major and Minor 3rds temporarily.", "intuition": "Sus4 floats ambiguously until the 4th falls down to 3.", "takeaway": "Suspensions delay harmonic identity cleanly.", "action": {"tab": "chord-lab", "chordId": "sus4"}},
        ],
    },
    {
        "id": "mlab-4-modes",
        "unit_id": "mus4-scales",
        "title": "Lab 4 · Bright vs. Dark Modes",
        "difficulty": "Intermediate",
        "duration_min": 10,
        "goal": "Trace modal brightness via raised and lowered scale degrees across the Codex and Atlas.",
        "steps": [
            {"id": "ml4-s1", "title": "Inspect Modal Brightness Order", "instruction": "Open the Codex chapter on Modes & Key Signatures.", "intuition": "Raising degrees lifts brightness (Lydian #4); flatting deepens shadow (Phrygian b2).", "takeaway": "7 notes generate 7 distinct tonal centers without changing pitch set.", "action": {"tab": "codex", "codexUnitId": "mus4-scales"}},
            {"id": "ml4-s2", "title": "Contrast Pentatonic Safety", "instruction": "Review why removing half-step tritones leaves 5 safe improvising tones.", "intuition": "Without the 4th and 7th semitone clash, almost any melodic skip sounds smooth.", "takeaway": "Pentatonics dominate global folk and rock guitar for acoustic ease.", "action": {"tab": "atlas", "atlasSection": "chords"}},
            {"id": "ml4-s3", "title": "Verify with Quick Refresh", "instruction": "Answer the Unit 4 mode quiz inside Proving Grounds.", "intuition": "Linking #4 / b6 ear markers builds instant modal recall.", "takeaway": "Ear cues + degree alterations beat rote key memorization.", "action": {"tab": "drills", "unitId": "mus4-scales"}},
        ],
    },
    {
        "id": "mlab-5-euclidean",
        "unit_id": "mus5-rhythm",
        "title": "Lab 5 · Polyrhythm & Euclidean Circles",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Spin dual-ring Euclidean grooves like Cuban Tresillo E(3,8) and 3-against-4 polyrhythms.",
        "steps": [
            {"id": "ml5-s1", "title": "Inspect Tresillo E(3,8) + Pulse E(4,8)", "instruction": "Load 3:8 Tresillo in Euclidean Rhythm Lab.", "intuition": "Euclid's algorithm produces `[1,0,0,1,0,0,1,0]` (3+3+2 grouping).", "takeaway": "Asymmetric even spacing creates infectious dance groove.", "action": {"tab": "rhythm-lab", "rhythmPreset": "tresillo"}},
            {"id": "ml5-s2", "title": "Watch 3:4 Hemiola LCM Cycle", "instruction": "Switch to 3-against-4 Polyrhythm and note LCM = 12 steps.", "intuition": "Two independent loops drift out of phase and snap cleanly back onto beat 1 every 12 subdivisions.", "takeaway": "LCM(a, b) determines how long polyrhythms take to realign.", "action": {"tab": "rhythm-lab", "rhythmPreset": "3v4"}},
            {"id": "ml5-s3", "title": "Test West African Bembé E(7,12)", "instruction": "Load Bembé E(7,12) against 4/12 quarter pulse.", "intuition": "Maximal evenness maximizes rhythmic symmetry without colliding continuously.", "takeaway": "Number theory silently powers world percussion timelines.", "action": {"tab": "rhythm-lab", "rhythmPreset": "bembe"}},
        ],
    },
    {
        "id": "mlab-6-acoustics",
        "unit_id": "mus6-acoustics",
        "title": "Lab 6 · Decibel & Room Physics",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Connect logarithmic decibels, standing room modes, and human ear loudness sensitivity.",
        "steps": [
            {"id": "ml6-s1", "title": "Inspect Decibel Scaling", "instruction": "Read Ch. 6 on dB intensity vs perceived loudness.", "intuition": "10x power gives +10 dB (~2x perceived loudness), while 2x power adds +3 dB.", "takeaway": "Adding a second identical violin gives +3 dB, never +100% loudness.", "action": {"tab": "codex", "codexUnitId": "mus6-acoustics"}},
            {"id": "ml6-s2", "title": "Locate Bass Room Modes", "instruction": "Check Acoustics Reference in Atlas to compute half-wavelength bass buildup.", "intuition": "When L = lambda/2 between walls, low bass piles into standing booming peaks.", "takeaway": "Corner bass traps dampen velocity/pressure nodes effectively.", "action": {"tab": "atlas", "atlasSection": "acoustics"}},
            {"id": "ml6-s3", "title": "Ask the Music Coach", "instruction": "Open Atlas & Coach to explore why rooms alter bass vs treble differently.", "intuition": "Short wavelengths scatter cleanly off furniture while long bass waves diffract everywhere.", "takeaway": "Room geometry dominates frequencies below the Schroeder threshold.", "action": {"tab": "atlas", "tutorTopic": "Room Acoustics", "tutorPrompt": "Why do small bedrooms create boomy uneven bass while sounding crisp at high treble?"}},
        ],
    },
]

MUSIC_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "mus-q1", "unit_id": "mus1-harmonics", "question": "A clarinet behaves acoustically like a pipe closed at one end, which predominantly boosts:", "options": ["Only odd harmonics (f0, 3f0, 5f0...)", "Only even harmonics (2f0, 4f0...)", "Pure sine waves with zero partials", "White noise with no pitch"], "correct_index": 0, "explanation": "Quarter-wave closed tubes enforce a pressure antinode at the reed and node at the open bell, favoring odd integer harmonics."},
    {"id": "mus-q2", "unit_id": "mus1-harmonics", "question": "If fundamental frequency f0 is 220 Hz (A3), what is the 4th harmonic frequency?", "options": ["440 Hz", "660 Hz", "880 Hz", "1100 Hz"], "correct_index": 2, "explanation": "Harmonic k sits at k * f0: 4 * 220 Hz = 880 Hz (two octaves above A3)."},
    {"id": "mus-q3", "unit_id": "mus2-intervals", "question": "In Just Intonation, a pure Major 3rd corresponds to the frequency ratio:", "options": ["3:2", "4:3", "5:4", "6:5"], "correct_index": 2, "explanation": "Pure 5:4 sits ~13.7 cents flatter than 12-TET's 2^(4/12), eliminating rapid beats."},
    {"id": "mus-q4", "unit_id": "mus2-intervals", "question": "How many cents exist inside one equal-tempered octave?", "options": ["100 cents", "700 cents", "1,000 cents", "1,200 cents"], "correct_index": 3, "explanation": "Each of the 12 equal semitones spans 100 cents, making 12 * 100 = 1,200 cents per octave."},
    {"id": "mus-q5", "unit_id": "mus3-chords", "question": "Why does a Dominant 7th chord (e.g. G7) urgently want to resolve back to C Major?", "options": ["It contains zero overtones", "Its 3rd (B) and b7th (F) form a tense tritone that resolves smoothly by half-step to C and E", "It uses only perfect fifths", "Its bass note is sub-audible"], "correct_index": 1, "explanation": "Tritone B–F resolves by minimal semitone voice-leading (B→C, F→E)."},
    {"id": "mus-q6", "unit_id": "mus3-chords", "question": "Switching a Major triad (0, 4, 7 semitones) to Minor lowers which chord member?", "options": ["Root", "3rd (from 4 to 3 semitones)", "5th", "Octave"], "correct_index": 1, "explanation": "Minor triads keep Root (0) and Perfect 5th (7) while flattening the 3rd from 4 to 3 semitones."},
    {"id": "mus-q7", "unit_id": "mus4-scales", "question": "Which diatonic mode has the brightest signature alteration compared to Major (Ionian)?", "options": ["Lydian (raised #4)", "Dorian (b3, b7)", "Phrygian (b2, b3, b6, b7)", "Locrian (b2, b3, b5, b6, b7)"], "correct_index": 0, "explanation": "Lydian raises the 4th degree by a semitone (#4), pushing sharpness brighter than standard Ionian."},
    {"id": "mus-q8", "unit_id": "mus4-scales", "question": "Moving clockwise around the Circle of Fifths adds one sharp per step by multiplying frequency by:", "options": ["5:4", "4:3", "3:2", "2:1"], "correct_index": 2, "explanation": "Ascending a fifth multiplies fundamental frequency by 3/2 (modulo octave folding)."},
    {"id": "mus-q9", "unit_id": "mus5-rhythm", "question": "Euclid's algorithm E(3, 8) generates which famous 3+3+2 groove?", "options": ["Waltz 3/4", "Cuban Tresillo [1,0,0,1,0,0,1,0]", "Straight 4-on-the-floor", "7/8 asymmetric reel"], "correct_index": 1, "explanation": "Spreading 3 beats maximally evenly across 8 subdivisions creates the 3-3-2 tresillo timeline."},
    {"id": "mus-q10", "unit_id": "mus5-rhythm", "question": "How many sixteenth/subdivision steps pass before a 3-against-5 polyrhythm realigns onto a shared downbeat?", "options": ["8 steps", "12 steps", "15 steps", "30 steps"], "correct_index": 2, "explanation": "LCM(3, 5) = 15 subdivisions between simultaneous beat-1 realignments."},
    {"id": "mus-q11", "unit_id": "mus6-acoustics", "question": "Adding a second identical speaker playing uncorrelated audio increases acoustic sound level by roughly:", "options": ["+1 dB", "+3 dB (doubled power)", "+10 dB", "+20 dB"], "correct_index": 1, "explanation": "10 * log10(2) ≈ +3.01 dB for doubled acoustic power."},
    {"id": "mus-q12", "unit_id": "mus6-acoustics", "question": "Human perception of both pitch (octaves) and loudness (decibels) maps physical stimuli:", "options": ["Linearly", "Logarithmically (Weber–Fechner)", "Quadratically", "Inversely with cube distance"], "correct_index": 1, "explanation": "Equal ratios of frequency or sound intensity produce roughly equal perceptual steps."},
]

MUSIC_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "mus-rub1", "topic": "Overtone Recipe & Timbre", "prompt": "Explain why two instruments playing 440 Hz A4 sound distinct, citing overtones and spectral centroid.", "rubric_criteria": ["Integer harmonic multiples (2f0, 3f0...)", "Relative harmonic amplitudes", "Spectral centroid / brightness shift"], "model_answer": "Both instruments share f0 = 440 Hz, giving the same perceived pitch, yet their body resonances weight upper harmonics differently (e.g. odd-heavy clarinet vs bright sawtooth bow), shifting the spectral centroid and waveform shape."},
    {"id": "mus-rub2", "topic": "Just Intonation vs 12-TET", "prompt": "Why does 12-Tone Equal Temperament intentionally slightly detune fifths and thirds from pure integer ratios?", "rubric_criteria": ["Pure integer ratios (3:2, 5:4)", "Pythagorean/syntonic comma drift across keys", "Equal 2^(1/12) compromise enables all 12 keys"], "model_answer": "Twelve pure 3:2 fifths slightly overshoot seven octaves (Pythagorean comma). Shrinking every semitone to 2^(1/12) distributes ~2c–14c error evenly so chords sound smooth in all 12 keys."},
    {"id": "mus-rub3", "topic": "Tritone & Dominant Tension", "prompt": "How does a V7 chord resolve cleanly to I using minimal voice leading?", "rubric_criteria": ["Presence of tritone (3rd & b7th)", "Half-step resolution to tonic root & 3rd", "Contrast between acoustic tension and consonance"], "model_answer": "Inside V7 (e.g. G–B–D–F), B and F form an unstable tritone. Leading tone B steps up a semitone to C while F drops a semitone to E, locking directly into C–E–G."},
    {"id": "mus-rub4", "topic": "Modal Rotation", "prompt": "How can two songs use the exact same C-major white keys yet feel completely different emotionally?", "rubric_criteria": ["Different tonal center / home pitch", "Reordered half-step intervals relative to tonic", "Example like Dorian vs Ionian"], "model_answer": "Anchoring harmony around D instead of C rotates the pattern into D Dorian (flat 3rd & flat 7th, minor yet lifted major 6th), reorienting every interval around a new resting tone."},
    {"id": "mus-rub5", "topic": "Euclidean Rhythms", "prompt": "Why does Euclidean E(3,8) produce 3+3+2 rather than evenly fractional beats?", "rubric_criteria": ["Discrete step grid", "Maximal even distribution (Bjorklund/Euclid GCD)", "Syncopated groove against 4/4 pulse"], "model_answer": "8 is not divisible by 3, so placing 3 beats as evenly as possible on an 8-slot discrete grid yields gaps 3, 3, and 2—pushing off-beat anticipation against steady 4-beat pulses."},
    {"id": "mus-rub6", "topic": "Logarithmic Decibels", "prompt": "Why does turning an amp from 10W to 20W only feel slightly louder while +10 dB takes 100W?", "rubric_criteria": ["Human loudness follows log10 intensity", "2x power is +3 dB", "10x power (+10 dB) ~2x perceived loudness"], "model_answer": "Acoustic dB uses 10*log10(P2/P1): doubling 10W to 20W yields just +3 dB, whereas a perceived doubling (~+10 dB) requires 10x power (100W)."},
]

MUSIC_GLOSSARY: list[dict[str, str]] = [
    {"term": "Fundamental (f0)", "category": "Acoustics", "intuition": "Lowest resonant frequency determining perceived musical pitch."},
    {"term": "Harmonic Series", "category": "Acoustics", "intuition": "Integer multiples f0, 2f0, 3f0, 4f0... riding atop a vibrating string or column."},
    {"term": "Spectral Centroid", "category": "Timbre", "intuition": "Center of mass of all harmonic frequencies—tracks perceived brightness."},
    {"term": "Timbre", "category": "Timbre", "intuition": "Tone color shaped by overtone balance and attack/decay envelope."},
    {"term": "Just Intonation", "category": "Tuning", "intuition": "Tuning intervals by exact small-integer ratios like 3:2 and 5:4."},
    {"term": "12-TET", "category": "Tuning", "intuition": "12-Tone Equal Temperament dividing an octave into 12 equal factors of 2^(1/12)."},
    {"term": "Cent", "category": "Tuning", "intuition": "1/100th of an equal-tempered semitone (1,200 cents = 1 octave)."},
    {"term": "Acoustic Beating", "category": "Acoustics", "intuition": "Slow volume wobble at |f1 - f2| Hz when two tones sit slightly out of tune."},
    {"term": "Pythagorean Comma", "category": "Tuning", "intuition": "~23.5-cent gap between stacking twelve 3:2 fifths vs seven 2:1 octaves."},
    {"term": "Triad", "category": "Harmony", "intuition": "Three-note chord stacking Root, 3rd, and 5th."},
    {"term": "Tritone", "category": "Harmony", "intuition": "6-semitone interval splitting the octave in half with restless tension."},
    {"term": "Voice Leading", "category": "Harmony", "intuition": "Moving individual chord voices smoothly by small steps across changes."},
    {"term": "Leading Tone", "category": "Harmony", "intuition": "7th scale degree sitting 1 semitone below tonic with strong upward pull."},
    {"term": "Diatonic Mode", "category": "Scales", "intuition": "One of 7 rotations of the major-scale W-W-H-W-W-W-H step pattern."},
    {"term": "Circle of Fifths", "category": "Scales", "intuition": "Geometric wheel arranging all 12 keys by pure/tempered fifth steps."},
    {"term": "Euclidean Rhythm E(k,n)", "category": "Rhythm", "intuition": "Spreading k pulses as evenly as possible across n discrete time slots."},
    {"term": "Tresillo", "category": "Rhythm", "intuition": "Foundational 3-3-2 rhythm E(3,8) powering Latin, Afrobeat & pop grooves."},
    {"term": "Polyrhythm", "category": "Rhythm", "intuition": "Layering two coprime beat divisions (like 3 against 4) simultaneously."},
    {"term": "Decibel (dB)", "category": "Acoustics", "intuition": "Logarithmic power/pressure scale where +10 dB means 10x acoustic power."},
    {"term": "Standing Room Mode", "category": "Acoustics", "intuition": "Bass resonance peak when room length equals an integer multiple of half-wavelengths."},
]

MUSIC_ATLAS: dict[str, Any] = {
    "intervals": [
        {"name": "Octave (P8)", "ratio": "2:1", "cents": "1200c (0c err)", "feel": "Complete harmonic fusion"},
        {"name": "Perfect 5th (P5)", "ratio": "3:2", "cents": "702c (-2c in ET)", "feel": "Open, stable power-chord backbone"},
        {"name": "Major 3rd (M3)", "ratio": "5:4", "cents": "386c (+14c in ET)", "feel": "Warm, bright triad core"},
        {"name": "Minor 3rd (m3)", "ratio": "6:5", "cents": "316c (-16c in ET)", "feel": "Reflective, bittersweet color"},
        {"name": "Tritone (A4/d5)", "ratio": "45:32", "cents": "590–600c", "feel": "Maximum V7 urgency seeking resolution"},
    ],
    "chords": [
        {"chord": "Major (I)", "semitones": "0 - 4 - 7", "tension": "Stable / Bright", "use": "Home tonic resolution"},
        {"chord": "Minor (i)", "semitones": "0 - 3 - 7", "tension": "Stable / Moody", "use": "Expressive darker tonic"},
        {"chord": "Dominant 7th (V7)", "semitones": "0 - 4 - 7 - 10", "tension": "High (3rd–b7 Tritone)", "use": "Drives cadence home to I"},
        {"chord": "Major 7th (Imaj7)", "semitones": "0 - 4 - 7 - 11", "tension": "Lush / Floating", "use": "Jazz, lo-fi & neo-soul"},
        {"chord": "Suspended 4th (sus4)", "semitones": "0 - 5 - 7", "tension": "Open Anticipation", "use": "Delays 3rd reveal cleanly"},
    ],
    "acoustics": [
        {"concept": "2x Acoustic Power", "math": "10 * log10(2)", "effect": "+3.0 dB slight lift"},
        {"concept": "10x Acoustic Power", "math": "10 * log10(10)", "effect": "+10.0 dB (~2x loudness)"},
        {"concept": "Axial Room Mode", "math": "f_n = n * c / (2L)", "effect": "Strong bass peaks at L = n*lambda/2"},
        {"concept": "Concert Pitch A4", "math": "440 Hz · f_n = 440 * 2^((n-69)/12)", "effect": "Equal-tempered chromatic grid"},
    ],
}

MUSIC_SRS_CARDS: list[dict[str, Any]] = [
    {"id": f"mus-srs-{i+1}", "unit_id": u_id, "topic": topic, "difficulty": diff, "card_type": "concept", "front": front, "back": back, "hint": hint, "formula_or_smiles": formula}
    for i, (u_id, topic, diff, front, back, hint, formula) in enumerate([
        ("mus1-harmonics", "Harmonic Series", "foundational", "What frequencies make up the harmonic series of fundamental f0?", "Integer multiples k * f0 (f0, 2f0, 3f0, 4f0...).", "Multiples of the string's fundamental vibration.", "f_n = n * f_0"),
        ("mus1-harmonics", "Odd Harmonics", "core", "Why does a clarinet sound hollow compared to an oboe or violin?", "Closed cylindrical pipes suppress even harmonics (2f0, 4f0), keeping odd harmonics.", "Closed-open boundary condition.", "f_k = (2k+1) * f_0"),
        ("mus1-harmonics", "Spectral Centroid", "core", "What acoustic measure tracks perceived 'brightness' of a timbre?", "Spectral centroid: the amplitude-weighted mean frequency of all partials.", "Weighted average frequency.", "C = Sum(f_k * A_k) / Sum(A_k)"),
        ("mus1-harmonics", "Fourier Synthesis", "foundational", "How does Fourier synthesis build sawtooth or square waves?", "By summing weighted sine waves at integer harmonic multiples.", "Superposition of sinusoids.", "y(t) = Sum(A_n * sin(n*w*t))"),
        ("mus2-intervals", "Perfect Fifth Ratio", "foundational", "What exact integer ratio defines a pure Just Perfect Fifth?", "3:2 (upper pitch vibrates 3 times per 2 cycles of lower).", "Third harmonic octave-folded down.", "r = 3 / 2"),
        ("mus2-intervals", "Just Major Third", "core", "What integer ratio defines a pure Major Third, and how far off is 12-TET?", "5:4 (~386.3 cents); 12-TET plays 400 cents (+13.7c sharp).", "5th harmonic folded down two octaves.", "5 / 4 vs 2^(4/12)"),
        ("mus2-intervals", "Acoustic Beating", "core", "If two notes play at 440 Hz and 443 Hz, what beat frequency do you hear?", "3 Hz amplitude pulsation (|f2 - f1|).", "Envelope wobble rate.", "f_beat = |f_2 - f_1|"),
        ("mus2-intervals", "12-TET Step", "foundational", "What multiplier advances pitch by exactly 1 semitone in 12-TET?", "2^(1/12) ≈ 1.059463.", "Twelfth root of octave 2:1.", "f_k = f_0 * 2^(k/12)"),
        ("mus3-chords", "Dominant 7th Tension", "core", "Which pair of notes inside a V7 chord creates the main harmonic pull toward Tonic?", "The 3rd and b7th form a tritone (e.g. B–F in G7), resolving by half-step.", "Two notes 6 semitones apart.", "B->C, F->E"),
        ("mus3-chords", "Minor vs Major Triad", "foundational", "What single semitone interval turns a Major triad (0-4-7) into Minor?", "Lowering the 3rd from 4 semitones to 3 semitones (0-3-7).", "Major vs Minor third.", "0 - 3 - 7"),
        ("mus3-chords", "Voice Leading", "core", "What is smooth voice leading?", "Moving each voice in a chord progression by the smallest interval possible (stepwise/common tones).", "Minimize voice travel.", "min Sum(|dp|)"),
        ("mus3-chords", "Sus4 Resolution", "foundational", "How does a Csus4 chord (C-F-G) naturally resolve?", "The suspended 4th (F) steps down 1 semitone to E (Major 3rd).", "4th resolves to 3rd.", "0-5-7 -> 0-4-7"),
        ("mus4-scales", "Brightest Mode", "core", "Why does Lydian sound dreamy and extra bright relative to Major?", "It raises the 4th degree (#4), turning all intervals slightly brighter.", "One step sharper than Ionian.", "1 - 2 - 3 - #4 - 5 - 6 - 7"),
        ("mus4-scales", "Dorian Minor Color", "core", "How does Dorian differ from Natural Minor (Aeolian)?", "Dorian has a raised natural Major 6th instead of b6.", "Groovy minor (Santana / Miles Davis).", "1 - 2 - b3 - 4 - 5 - 6 - b7"),
        ("mus4-scales", "Circle of Fifths", "foundational", "Stepping clockwise on the Circle of Fifths corresponds to adding:", "One sharp (#) to the key signature (ascending by 7 semitones / 3:2).", "Multiply by 3/2 mod 2.", "+7 semitones"),
        ("mus4-scales", "Pentatonic Safety", "foundational", "Why do Minor/Major Pentatonic scales rarely sound dissonant over chords?", "They omit the 2 half-step intervals that form harsh tritones.", "5 notes, zero half-steps.", "C-D-E-G-A"),
        ("mus5-rhythm", "Tresillo E(3,8)", "core", "Write the binary hit pattern of Cuban Tresillo E(3,8).", "[1, 0, 0, 1, 0, 0, 1, 0] — a 3+3+2 grouping.", "3 hits across 8 steps.", "E(3,8) = 3+3+2"),
        ("mus5-rhythm", "Polyrhythm Realignment", "foundational", "When playing 3-against-4 polyrhythm, after how many subdivisions do hits align?", "Every 12 subdivisions (LCM(3, 4) = 12).", "Least Common Multiple.", "LCM(a, b)"),
        ("mus5-rhythm", "Bjorklund Algorithm", "advanced", "What algorithm spaces k beats maximally evenly across n slots?", "Bjorklund's algorithm (isomorphic to Euclid's GCD remainder reduction).", "Remainder spreading.", "gcd(k, n)"),
        ("mus5-rhythm", "Syncopation", "foundational", "What creates rhythmic syncopation?", "Accenting weak/off-beat subdivisions while tying across expected strong downbeats.", "Surprise against pulse.", "Off-beat emphasis"),
        ("mus6-acoustics", "Double Power dB", "core", "How many decibels does doubling acoustic power add?", "+3.01 dB (10 * log10(2)).", "Power doubles -> +3 dB.", "10 * log10(2) = 3.01"),
        ("mus6-acoustics", "Doubled Perceived Loudness", "core", "Roughly how much acoustic power increase sounds twice as loud to human ears?", "~10x power (+10 dB).", "Logarithmic psychoacoustics.", "10 * log10(10) = 10 dB"),
        ("mus6-acoustics", "Room Axial Mode", "core", "At what wavelength does a first axial standing wave form between walls distance L apart?", "lambda = 2L -> frequency f = c / (2L).", "Speed of sound ~343 m/s.", "f_1 = c / (2L)"),
        ("mus6-acoustics", "Wavelength vs Obstacle", "foundational", "Why do low 50 Hz bass waves wrap around furniture while 5 kHz treble bounces cleanly?", "50 Hz wavelength (~6.9 m) is larger than furniture; 5 kHz (~6.9 cm) reflects specularly.", "Compare lambda = c/f to object size.", "lambda = 343 / f"),
    ])
]


def get_full_music_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "music",
        "title": "Music Theory, Acoustics & Sound Synthesis",
        "subtitle": "Harmonic Series, Just vs. 12-TET Ratios, Voice Leading & Euclidean Polyrhythms",
        "units": MUSIC_UNITS,
        "labs": MUSIC_LABS,
        "quiz_questions": MUSIC_QUIZ_QUESTIONS,
        "rubric_challenges": MUSIC_RUBRIC_CHALLENGES,
        "atlas": MUSIC_ATLAS,
        "glossary": MUSIC_GLOSSARY,
    }
