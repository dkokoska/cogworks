"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Linguistics, Language & Visual Architecture."""

from __future__ import annotations

from typing import Any

LINGART_UNITS: list[dict[str, Any]] = [
    {
        "id": "la1-phonetics",
        "code": "Unit 1",
        "title": "Articulatory & Acoustic Phonetics: Formants F1/F2 & the IPA Vowel Map",
        "subtitle": "Mapping Tongue Height (F1), Frontness (F2) & Vocal-Cord Voicing Straight to Sound Waves",
        "duration_min": 20,
        "accent": "#2dd4bf",
        "description": "See every spoken vowel sit inside a 2D acoustic plane where jaw opening raises F1 and forward tongue advancement elevates F2 cleanly.",
        "key_concepts": ["IPA Chart", "Vocal Tract Resonance F1/F2", "Minimal Contrast Pairs", "Voiced vs Voiceless", "Allophones vs Phonemes"],
    },
    {
        "id": "la2-syntax",
        "code": "Unit 2",
        "title": "Generative Syntax, Constituency Trees & Structural Ambiguity",
        "subtitle": "Hierarchical Recursion (X-Bar Merge), Prepositional Attachment & Chomsky's Autonomy",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": "Unpack why human sentences form nested trees rather than flat word beads—resolving humorous double meanings and showing syntax works independently of literal sense.",
        "key_concepts": ["Phrase Structure Trees", "NP vs VP Attachment", "Recursive Merge", "Syntactic Autonomy", "Universal Grammar Principles"],
    },
    {
        "id": "la3-evolution",
        "code": "Unit 3",
        "title": "Historical Linguistics, Grimm's Law & Script Evolution",
        "subtitle": "From Proto-Indo-European *ph₂tḗr to English 'father' & Phoenician Logogram Compression",
        "duration_min": 22,
        "accent": "#10b981",
        "description": "Trace systematic consonant rotations across millennia (p→f, t→θ, d→t) proving English, Latin, Greek, and Sanskrit descended cleanly from one ancestral tree.",
        "key_concepts": ["Grimm's First Consonant Shift", "Cognate Triangulation", "Phonetic Writing Compression", "Rebus Principle", "Language Phylogenies"],
    },
    {
        "id": "la4-pragmatics",
        "code": "Unit 4",
        "title": "Semantics, Gricean Pragmatics & Implicature Inference",
        "subtitle": "How Listeners Compute Unspoken Intent Beyond Literal Truth Tables",
        "duration_min": 18,
        "accent": "#06b6d4",
        "description": "Formalize conversational implicature via H. P. Grice's four Cooperative Maxims (Quantity, Quality, Relation, Manner) and context-aware speech acts.",
        "key_concepts": ["Grice Cooperative Maxims", "Conversational Implicature", "Speech Acts (Austin/Searle)", "Scalar Quantifiers", "Semantic Drift"],
    },
    {
        "id": "la5-visual",
        "code": "Unit 5",
        "title": "Visual Optics, Brunelleschi Perspective & Color Opponent Geometry",
        "subtitle": "Reconstructing 3D Space on 2D Canvas With Vanishing Rays, Golden Proportion & Cones",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Connect Renaissance single-point perspective geometry to human photoreceptor RGB–opponent color perception and Golden Ratio composition balance.",
        "key_concepts": ["Linear 1-Point Perspective", "Horizon Eye-Level Law", "Golden Ratio φ = 1.618", "Trichromatic Opponent Colors", "Chiaroscuro Value Contrast"],
    },
    {
        "id": "la6-architecture",
        "code": "Unit 6",
        "title": "Structural Architecture: Lintels, Roman Arches & Gothic Pointed Thrust",
        "subtitle": "Escaping Stone's Tensile Fracture Limit via Pure Compression Curves & Flying Buttresses",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": "Compare why horizontal stone beams snap under quadratic L² bending while semicircular, pointed Gothic & catenary arches redirect gravity purely through compression.",
        "key_concepts": ["Tensile Failure wL²/8", "Outward Arch Thrust H", "Pointed Gothic Geometry", "Flying Buttresses", "Inverted Catenary Curve"],
    },
]

LINGART_LABS: list[dict[str, Any]] = [
    {
        "id": "lalab-1-phonetics",
        "unit_id": "la1-phonetics",
        "title": "Lab 1 · Probe the IPA F1/F2 Vowel Trapezoid & Grimm's Law Cognates",
        "difficulty": "Foundational",
        "duration_min": 9,
        "goal": "Sweep jaw height (F1) and tongue frontness (F2) inside the IPA vowel box and trace PIE→English consonant shifts.",
        "steps": [
            {"id": "la1-s1", "title": "Sweep /i/ ('beet') to /ɑ/ ('father') Across Acoustic Space", "instruction": "Open IPA Phonetics Lab, compare (F1=280, F2=2250) against (F1=760, F2=1100).", "intuition": "Opening your jaw raises F1 cleanly (~280 → 760 Hz), while retracting tongue body plunges F2 (>2200 → 1100 Hz)!", "takeaway": "Human speech perception reads clean geometric ratios inside formant frequency space.", "action": {"tab": "phonetics-lab", "f1Hz": 760, "f2Hz": 1100, "rounded": False}},
            {"id": "la1-s2", "title": "Trace PIE *pṓds → Latin pēs → English 'foot' (Grimm's Law)", "instruction": "Click the 'ped' cognate preset inside Grimm's Law Cognate Tracker.", "intuition": "Two completely systematic historical rules—*p→f AND *d→t—explain why Latin 'ped-estrian' and English 'foot' are twin sister words!", "takeaway": "Sound change operates blindly across whole phoneme classes without exceptions.", "action": {"tab": "phonetics-lab", "cognateId": "ped"}},
        ],
    },
    {
        "id": "lalab-2-syntax",
        "unit_id": "la2-syntax",
        "title": "Lab 2 · Split Structural Ambiguity Inside Hierarchical Syntax Trees",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Rewire constituency attachment (VP vs NP) and test Chomsky's syntactic autonomy.",
        "steps": [
            {"id": "la2-s1", "title": "Re-Attach 'with the telescope' From VP to NP", "instruction": "Open Syntax Trees Lab on 'I saw the astronomer with the telescope' and toggle Tree A vs Tree B.", "intuition": "Identical surface words in identical order snap into completely different mental meanings purely by moving one hierarchical branch!", "takeaway": "Human language computes over invisible trees, not flat word strings.", "action": {"tab": "syntax-lab", "sentenceId": "telescope", "interpretation": "B"}},
            {"id": "la2-s2", "title": "Prove Syntax != Semantics ('Colorless green ideas')", "instruction": "Switch sentence to 'Colorless green ideas sleep furiously' and contrast A vs B.", "intuition": "Zero literal imagery passes—yet Tree A feels unmistakably English while scrambled Tree B crashes immediately.", "takeaway": "Grammatical Merge operates structurally above dictionary semantics.", "action": {"tab": "syntax-lab", "sentenceId": "colorless_green", "interpretation": "A"}},
        ],
    },
    {
        "id": "lalab-3-visual",
        "unit_id": "la6-architecture",
        "title": "Lab 3 · Snap Stone Lintels vs Channel Gothic Compression & Vanishing Rays",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Quantify bending fracture, outward lateral thrust H = wL²/(8h), Golden Ratio φ & perspective geometry.",
        "steps": [
            {"id": "la3-s1", "title": "Exceed Stone Lintel Tensile Limit & Switch to Pointed Gothic Arch", "instruction": "Open Perspective & Arch Lab with span = 16 m on 'Stone Lintel', then click 'Pointed Gothic Arch'.", "intuition": "Lintel midspan bending wL²/8 cracks stone past ~6 m! Raising a pointed arch crown cuts lateral outward thrust sharply so tall walls hold stained glass!", "takeaway": "Gothic architecture is visible structural force diagrams frozen in stone.", "action": {"tab": "visual-lab", "mode": "arch", "structureType": "pointed_gothic", "spanM": 16, "riseM": 11}},
            {"id": "la3-s2", "title": "Align 1-Point Vanishing Corridor & Color Harmonies", "instruction": "Switch to Perspective & Color mode, adjust Vanishing X/Horizon Y and inspect Triadic vs Complementary hex wheels.", "intuition": "All parallel depth lines converge onto one vanishing horizon point, turning 3D corridors into crisp 2D geometry.", "takeaway": "Artistic realism rests on projective geometry and opponent-cone contrast.", "action": {"tab": "visual-lab", "mode": "perspective", "harmony": "triadic"}},
        ],
    },
    {
        "id": "lalab-4-synthesis",
        "unit_id": "la4-pragmatics",
        "title": "Lab 4 · Drill Pragmatics, Writing Systems & Architectural Paradoxes",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Synthesize phonetic acoustics, constituency trees, Gricean implicatures & catenary statics.",
        "steps": [
            {"id": "la4-s1", "title": "Master Units 1–6 Assessments", "instruction": "Complete Practice quizzes and review Historical Milestones & Paradoxes inside the Atlas.", "intuition": "Language trees and stone cathedrals share one deep truth: hidden structural geometry makes complex forms stand cleanly.", "takeaway": "Structure precedes surface ornament in speech and architecture alike.", "action": {"tab": "drills", "unitId": "la1-phonetics"}},
        ],
    },
]

LINGART_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "la-q01", "unit_id": "la1-phonetics", "question": "In acoustic vowel phonetics, which anatomical gesture raises the First Formant frequency (F1) most strongly?", "options": ["Pressing lips tightly round", "Lowering the jaw / opening the tongue away from the roof of the mouth (High /i/ → Low /ɑ/)", "Moving tongue tip strictly forward", "Whispering quietly"], "correct_index": 1, "explanation": "F1 tracks oral openness inversely to tongue height: low open /ɑ/ peaks near 760 Hz while high /i/, /u/ sit near 280–310 Hz."},
    {"id": "la-q02", "unit_id": "la1-phonetics", "question": "What exact vocal-fold timing contrast separates /p, t, k/ from /b, d, g/ in English?", "options": ["Nasal airflow opening", "Voicing (vocal fold vibration onset / Voice Onset Time)", "Tongue blade curling", "Lip protrusion"], "correct_index": 1, "explanation": "Same lip/tongue place and stop closure—/b, d, g/ vibrate the glottis cleanly while /p, t, k/ delay voicing."},
    {"id": "la-q03", "unit_id": "la2-syntax", "question": "What fundamental property of human grammar explains why a single sentence like 'I saw the astronomer with the telescope' has TWO distinct meanings?", "options": ["Dictionary typo", "Hierarchical Constituency Structure (different phrase-tree attachment sites for the PP modifier!)", "Passive voice reversal", "Tone shift"], "correct_index": 1, "explanation": "PP attached under VP acts as instrument; PP attached under NP modifies 'the astronomer' directly."},
    {"id": "la-q04", "unit_id": "la2-syntax", "question": "Why did Noam Chomsky construct the famous sentence 'Colorless green ideas sleep furiously'?", "options": ["To advocate poetic freedom", "To prove grammatical Syntax operates autonomously from literal Semantic plausibility", "To invent irregular verbs", "To disprove vowel harmony"], "correct_index": 1, "explanation": "Every speaker distinguishes grammatical nonsense from word-salad permutations immediately via structural syntax."},
    {"id": "la-q05", "unit_id": "la3-evolution", "question": "By Grimm's Law (First Germanic Consonant Shift), how did Proto-Indo-European *p, *t, *k systematically transform into English words like 'father', 'three', 'hundred'?", "options": ["Disappeared completely", "Shifted cleanly from Voiceless Stops (*p, *t, *k) into Voiceless Fricatives (*f, *θ, *h)!", "Turned into nasal vowels", "Borrowed directly from French"], "correct_index": 1, "explanation": "Systematic sound laws relate Latin pater/tres/centum cleanly to English father/three/hundred."},
    {"id": "la-q06", "unit_id": "la3-evolution", "question": "What historical breakthrough enabled the Phoenician alphabet (~1050 BCE) to spread literacy far wider than 600+ character cuneiform or hieroglyphs?", "options": ["Printing presses", "Phonemic compression: assigning ~22 consonant letters strictly by consonant sound (acrophony) rather than thousands of meaning-specific logograms!", "Using only vowels", "Carving bronze blocks"], "correct_index": 1, "explanation": "Encoding tiny discrete speech sounds instead of whole concepts slashed memorization overhead 25×."},
    {"id": "la-q07", "unit_id": "la4-pragmatics", "question": "If you write a recommendation letter for a math professor saying ONLY 'He has neat handwriting and shows up on time', which Gricean Maxim are you intentionally flouting to imply weakness?", "options": ["Maxim of Quality", "Maxim of Quantity (conspicuously omitting relevant mathematical skill conveys strong negative implicature!)", "Acoustic voicing rule", "Syllable coda constraint"], "correct_index": 1, "explanation": "Giving far less informative praise than required triggers immediate pragmatic inference without stating criticism explicitly."},
    {"id": "la-q08", "unit_id": "la5-visual", "question": "In Filippo Brunelleschi's linear 1-point perspective, where do ALL parallel lines perpendicular to the picture plane (e.g., ceiling beams & floor tiles) converge?", "options": ["Directly at frame corners", "Onto a single Vanishing Point sitting strictly along the viewer's Eye-Level Horizon Line!", "Below the floor margin", "At the Golden Ratio spiral"], "correct_index": 1, "explanation": "Projecting 3D parallel z-rays onto a 2D picture plane forces every orthogonal depth ray toward (x_vp, y_horizon)."},
    {"id": "la-q09", "unit_id": "la5-visual", "question": "In opponent-process human color vision, why can a person NEVER perceive a 'reddish-green' or 'yellowish-blue' single patch?", "options": ["Only 2 cone types exist", "Retinal ganglion neurons encode Red–Green and Blue–Yellow via mutually antagonistic push-pull opponent channels!", "Green light absorbs red photons", "Corneas filter green hues"], "correct_index": 1, "explanation": "Because L vs M cone subtraction signals EITHER +Red OR −Green along one neural wire, opposite hues cancel out into neutral gray!"},
    {"id": "la-q10", "unit_id": "la6-architecture", "question": "Why does spanning a wide 16 m hall with a solid flat stone lintel fail catastrophically compared to a Roman arch?", "options": ["Stone melts at 30°C", "Flat beam bending moment wL²/8 induces strong TENSILE stretching on the bottom face—where unreinforced stone cracks at ~1/10th its compressive strength!", "Arches are lighter than air", "Lintels violate gravity"], "correct_index": 1, "explanation": "Stone resists crushing compression brilliantly yet snaps quickly under tension; curved arches convert span loads cleanly into compression!"},
    {"id": "la-q11", "unit_id": "la6-architecture", "question": "How did Gothic builders unlock soaring 40-meter cathedral naves filled with fragile stained glass instead of massive thick Romanesque fortress walls?", "options": ["Structural steel girders", "Pointed arches cut horizontal thrust H = wL²/(8h), while exterior Flying Buttresses carry remaining outward lateral thrust off thin walls!", "Pumping helium inside vaults", "Solid gold mortar"], "correct_index": 1, "explanation": "Steeper pointed profiles steepen thrust lines downward; exterior flying buttresses divert lateral kicks cleanly outside the glass perimeter."},
    {"id": "la-q12", "unit_id": "la6-architecture", "question": "Why did Robert Hooke and Antoni Gaudí design arches & domes by hanging flexible weighted chains upside down ('catenary curve')?", "options": ["It looks ornamental", "A hanging chain under gravity adopts zero-bending PURE TENSION—so flipping the exact shape upright produces zero-bending PURE COMPRESSION!", "Chains shrink concrete weight", "Gaudí disliked geometry"], "correct_index": 1, "explanation": "'Ut pendet continuum flexile, sic stabit contiguum rigidum inversum' — inversion eliminates bending tension completely."},
]

LINGART_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "la-rub-1", "unit_id": "la1-phonetics", "topic": "Acoustic Vowel Formants (F1/F2) & Grimm's Sound Laws", "prompt": "Explain how vocal-tract shape separates high/front /i/ from low/back /ɑ/ in F1×F2 acoustic space, and trace how Grimm's Law links PIE/Latin *p, *t, *d directly to English cognates.", "rubric_criteria": ["Maps tongue height inversely to F1 and tongue advancement directly to F2", "Explains systematic phoneme-class correspondence (*p→f, *t→θ, *d→t) across cognate sets", "Uses 'pater/father' or 'ped/foot' accurately to contrast borrowing vs inheritance"], "model_answer": "Oral cavity resonance sets vowel identity quantitatively: raising the jaw shrinks front volume (low F1 ~280 Hz for /i/) while extending the throat, and moving the tongue forward lifts F2 (~2250 Hz vs ~1100 Hz for back /ɑ/). Across deep time, Jacob Grimm proved consonants shift systematically rather than randomly: PIE *pṓds → Latin ped- yet → English 'foot' via regular *p→f and *d→t shifts."},
    {"id": "la-rub-2", "unit_id": "la2-syntax", "topic": "Hierarchical Constituency vs Flat Word Chains", "prompt": "Using 'I saw the astronomer with the telescope' and Chomsky's 'Colorless green ideas sleep furiously', defend why mental grammar builds recursive nested trees instead of N-gram word sequences.", "rubric_criteria": ["Draws distinct VP-attachment vs NP-attachment trees producing opposite semantic scopes", "Shows identical linear word sequence cannot account for structural ambiguity", "Explains 'Colorless green ideas' proves syntactic Merge rules hold cleanly independent of lexical probability"], "model_answer": "Linear Markov word sequences cannot explain how 'I saw the astronomer with the telescope' yields two unambiguous interpretations—only distinct hierarchical attachment nodes (PP inside VP as instrument vs inside NP as astronomer-modifier) separate them cleanly. Similarly, 'Colorless green ideas sleep furiously' carries zero semantic sense yet triggers clear well-formed grammaticality absent when scrambled."},
    {"id": "la-rub-3", "unit_id": "la6-architecture", "topic": "Why Lintels Crack, Arches Thrust & Pointed Gothic/Catenaries Soar", "prompt": "Compare tensile beam bending in wide stone lintels against horizontal thrust H = wL²/(8h) in Roman semicircular arches, and explain how pointed Gothic arches + flying buttresses + catenary curves conquer height cleanly.", "rubric_criteria": ["Cites brittle masonry tensile failure under wL²/8 quadratic bending moment", "Derives how raising crown height h reduces outward lateral thrust H = wL²/(8h)", "Explains exterior flying buttresses & inverted hanging-chain catenaries eliminating bending moments"], "model_answer": "Stone boasts immense compressive crushing strength yet breaks effortlessly under tensile stretching along the underside of a flat lintel past ~5 m. Arches curve loads around compression paths, at the price of outward lateral kick H = wL²/(8h). Pointed Gothic arches lift h sharply to cut outward kick, offloading remaining push onto exterior flying buttresses so walls open up for stained glass. Better still, inverted catenary curves follow the pure compression thrust line identically!"},
    {"id": "la-rub-4", "unit_id": "la5-visual", "topic": "Projective Perspective & Opponent-Process Color Harmony", "prompt": "Explain the projective geometry rule behind 1-point linear perspective and relate trichromatic opponent color channels to complementary aesthetic contrast.", "rubric_criteria": ["Connects parallel 3D z-receding edges to convergence at one horizon vanishing point", "Distinguishes L/M/S cones from neural Red–Green / Blue–Yellow opponent wiring", "Relates Golden Ratio framing & complementary color contrast to visual attention"], "model_answer": "Under pinhole projection onto a 2D image plane, every set of parallel depth lines in 3D converges at a unique vanishing point pinned along the viewer's horizontal eye level—creating instant volumetric depth. Meanwhile, color perception wires three cone types into opponent Red–Green and Blue–Yellow push-pull channels; pairing complementary hues maximally excites opposing sides simultaneously for vivid legibility."},
]

LINGART_SRS_CARDS: list[dict[str, str]] = [
    {"id": "ling-srs-01", "unit_id": "la1-phonetics", "topic": "F1 & F2 Acoustic Vowel Axes", "difficulty": "easy", "card_type": "Phonetics", "front": "What articulatory vowel dimensions correspond to First Formant (F1) and Second Formant (F2)?", "back": "F1 rises as jaw/tongue lowers (Open/Low = high F1). F2 rises as tongue pushes forward (Front = high F2, Back = low F2).", "hint": "F1 = jaw openness; F2 = frontness", "formula_or_smiles": "High F1=Low Vowel | High F2=Front"},
    {"id": "ling-srs-02", "unit_id": "la1-phonetics", "topic": "Voice Onset Time Contrast", "difficulty": "easy", "card_type": "Phonetics", "front": "What single articulatory parameter separates consonant pairs p/b, t/d, k/g?", "back": "Voicing (glottal vocal-fold vibration / VOT): b, d, g are voiced; p, t, k are voiceless at identical oral closure sites.", "hint": "Vocal cord buzz vs puff of air", "formula_or_smiles": "[±voice] Minimal Pairs"},
    {"id": "ling-srs-03", "unit_id": "la1-phonetics", "topic": "Phoneme vs Allophone", "difficulty": "medium", "card_type": "Phonology", "front": "Contrast a Phoneme (/p/) with its context-dependent Allophones ([pʰ] in 'pin' vs [p] in 'spin').", "back": "Phonemes distinguish word meanings (/pin/ vs /bin/); Allophones are predictable phonetic variants in complementary contexts never altering dictionary meaning.", "hint": "Meaning-changing vs rule-driven variant", "formula_or_smiles": "/Phoneme/ → {[Allophone₁], [Allophone₂]}"},
    {"id": "ling-srs-04", "unit_id": "la1-phonetics", "topic": "Vowel Schwa /ə/", "difficulty": "easy", "card_type": "Phonetics", "front": "Where does neutral English Schwa /ə/ ('about', 'sofa') sit inside acoustic F1/F2 space?", "back": "Dead center (F1 ≈ 500 Hz, F2 ≈ 1480 Hz)—matching a uniform relaxed open-closed neutral acoustic tube!", "hint": "Center of the vowel trapezoid", "formula_or_smiles": "/ə/ ≈ Uniform Neutral Tube"},
    {"id": "ling-srs-05", "unit_id": "la2-syntax", "topic": "Structural Constituency Ambiguity", "difficulty": "easy", "card_type": "Syntax", "front": "How can one grammatical string ('I saw the astronomer with the telescope') carry two crisp literal meanings?", "back": "Syntactic tree attachment: [VP ... [PP]] = instrument I used; [NP astronomer [PP]] = modifier describing which astronomer.", "hint": "Different hierarchical parse trees", "formula_or_smiles": "VP-Attach vs NP-Attach"},
    {"id": "ling-srs-06", "unit_id": "la2-syntax", "topic": "Chomsky's 'Colorless Green Ideas'", "difficulty": "easy", "card_type": "Syntax", "front": "What core linguistic claim did 'Colorless green ideas sleep furiously' establish in 1957?", "back": "Autonomy of Syntax: well-formed hierarchical grammar cleanly operates independently of semantic sense or statistical word co-occurrence!", "hint": "Grammatical != Meaningful", "formula_or_smiles": "Syntax ⊥ Semantics"},
    {"id": "ling-srs-07", "unit_id": "la2-syntax", "topic": "Recursive Center-Embedding", "difficulty": "medium", "card_type": "Syntax", "front": "In principle grammar supports infinite clause recursion—why do 3+ center-embedded clauses ('The rat the cat the dog chased killed...') choke human readers?", "back": "Competence is theoretically unbounded, yet Human Working Memory (~4±1 chunks, CogPsych!) overflows tracking stacked open dependencies before resolving verbs.", "hint": "Unbounded grammar meets 4-slot RAM limit", "formula_or_smiles": "Competence ∞ vs ~4-Chunk Buffer"},
    {"id": "ling-srs-08", "unit_id": "la2-syntax", "topic": "Subject-Auxiliary Inversion Rule", "difficulty": "medium", "card_type": "Syntax", "front": "Why do children learning yes/no questions ('Is the dog that is brown happy?') never front the FIRST 'is' ('*Is the dog that brown is happy?')?", "back": "Rules are structure-dependent: syntax targets the MATRIX clause auxiliary head of the whole NP tree, never counting flat word indices!", "hint": "Tree height beats linear word order", "formula_or_smiles": "Move Matrix Head, Never 1st Verb"},
    {"id": "ling-srs-09", "unit_id": "la3-evolution", "topic": "Grimm's First Consonant Shift", "difficulty": "medium", "card_type": "Hist Ling", "front": "State the two classic consonant chain shifts of Grimm's Law separating Germanic/English from Latin/Greek cognates.", "back": "1) PIE Voiceless Stops (*p, *t, *k) → Fricatives (*f, *θ, *h) [pater→father]; 2) PIE Voiced Stops (*b, *d, *g) → Voiceless Stops (*p, *t, *k) [duo→two, ped→foot].", "hint": "p→f, t→th, d→t", "formula_or_smiles": "p→f | t→θ | k→h | d→t"},
    {"id": "ling-srs-10", "unit_id": "la3-evolution", "topic": "Phonetic Writing Compression", "difficulty": "easy", "card_type": "Writing", "front": "How did Bronze-Age Levantine scripts compress thousands of pictographs down into an alphabet of ~22 signs?", "back": "Acrophony + Rebus principle: draw an ox head ('alp) and borrow strictly its OPENING consonant /ʔ/ → letter Aleph / A!", "hint": "Pictograph sound-first abstraction", "formula_or_smiles": "Logogram (~2000) → Alphabet (~26)"},
    {"id": "ling-srs-11", "unit_id": "la3-evolution", "topic": "Pāṇini's Generative Grammar (~500 BCE)", "difficulty": "hard", "card_type": "History", "front": "Why do modern compiler writers revere Pāṇini's Sanskrit 'Aṣṭādhyāyī' (~3,959 rules)?", "back": "It encoded entire Sanskrit morphology losslessly using formal rewrite rules, meta-symbols, and precedence ordering—anticipating Backus–Naur Form (BNF) by 2,400 years!", "hint": "Ancient formal BNF rewrite grammar", "formula_or_smiles": "Pāṇini ≈ Proto-BNF Grammar"},
    {"id": "ling-srs-12", "unit_id": "la3-evolution", "topic": "Morphological Typology Spectrum", "difficulty": "medium", "card_type": "Typology", "front": "Distinguish Isolating (Mandarin/Vietnamese), Agglutinative (Turkish/Finnish), and Fusional (Latin/Spanish) word morphology.", "back": "Isolating: 1 morpheme/word. Agglutinative: transparent beads-on-string affixes (1 function each). Fusional: single endings pack tense+person+number jointly.", "hint": "Separate words vs transparent glue vs fused packets", "formula_or_smiles": "Isolating | Agglutinative | Fusional"},
    {"id": "ling-srs-13", "unit_id": "la4-pragmatics", "topic": "Grice's Cooperative Maxims", "difficulty": "easy", "card_type": "Pragmatics", "front": "List H. P. Grice's 4 Cooperative Conversation Maxims governing implicit meaning.", "back": "1) Quantity (right info amount), 2) Quality (be truthful), 3) Relation (stay relevant), 4) Manner (avoid obscurity/ambiguity).", "hint": "Quantity, Quality, Relation, Manner", "formula_or_smiles": "Flout Maxim → Implicature"},
    {"id": "ling-srs-14", "unit_id": "la4-pragmatics", "topic": "Saussure Signifier vs Signified", "difficulty": "easy", "card_type": "Semiotics", "front": "What did Ferdinand de Saussure mean by the 'Arbitrariness of the Linguistic Sign'?", "back": "There is no physical link between spoken acoustic signifier ('tree' / 'arbre' / 'ki') and mental concept signified—meaning emerges purely from systemic contrast.", "hint": "Sound pattern != essence of object", "formula_or_smiles": "Signifier ⊥ Signified (System Value)"},
    {"id": "ling-srs-15", "unit_id": "la4-pragmatics", "topic": "Weak vs Strong Sapir–Whorf", "difficulty": "medium", "card_type": "Cognition", "front": "How do Cognitive Scientists judge Linguistic Determinism vs Linguistic Relativity today?", "back": "Strong Determinism ('language traps thought completely') is REFUTED; Weak Relativity holds cleanly—habitual grammar & color terms bias fast memory & attention splits.", "hint": "Nudges attention, doesn't imprison logic", "formula_or_smiles": "Strong False | Weak Biases Attention"},
    {"id": "ling-srs-16", "unit_id": "la4-pragmatics", "topic": "Performative Speech Acts (Austin)", "difficulty": "medium", "card_type": "Pragmatics", "front": "What turns utterances like 'I now pronounce you married' or 'I bet $20' into Performative Speech Acts?", "back": "Saying the words in proper institutional context LITERALLY executes the social/legal state change itself—not merely describing true/false reality!", "hint": "Saying == Doing", "formula_or_smiles": "Utterance = Social State Mutation"},
    {"id": "ling-srs-17", "unit_id": "la5-visual", "topic": "Linear 1-Point Vanishing Law", "difficulty": "easy", "card_type": "Visual Arts", "front": "In Brunelleschi's linear perspective, where must the Vanishing Point of orthogonal depth lines lie?", "back": "Directly on the horizontal Eye-Level Horizon Line—shifting eye height lowers or raises every horizon convergence ray uniformly!", "hint": "Always pinned on Eye-Level Horizon", "formula_or_smiles": "Parallel Depth Rays → (VP_x, Horizon_y)"},
    {"id": "ling-srs-18", "unit_id": "la5-visual", "topic": "Opponent-Process Color Vision", "difficulty": "medium", "card_type": "Optics", "front": "How do 3 retinal cone types (S/M/L) generate complementary color contrast and zero 'reddish-green'?", "back": "Retinal wiring pairs L−M (Red↔Green) and (L+M)−S (Yellow↔Blue) along antagonistic channels—complements trigger peak mutual opponent contrast!", "hint": "Push-pull opponent wiring", "formula_or_smiles": "R−G | Y−B Opponent Axes"},
    {"id": "ling-srs-19", "unit_id": "la5-visual", "topic": "Golden Ratio φ Architecture", "difficulty": "easy", "card_type": "Proportion", "front": "State the defining proportion of Golden Ratio φ ≈ 1.618034.", "back": "(a + b) / a = a / b = φ = (1 + √5) / 2 ≈ 1.618 (dividing frames near 38.2% / 61.8% avoids stiff symmetry).", "hint": "Part-to-whole self-similarity", "formula_or_smiles": "φ = (1 + √5)/2 ≈ 1.618"},
    {"id": "ling-srs-20", "unit_id": "la5-visual", "topic": "Rule of Thirds vs Symmetry Tension", "difficulty": "easy", "card_type": "Composition", "front": "Why do painters reserve dead-center bilateral symmetry for sacred icons/altars while placing narrative subjects on Golden / Thirds intersections?", "back": "Center symmetry signals timeless stillness and monumental power; asymmetric Golden intersections drive dynamic diagonal eye flow.", "hint": "Static reverence vs dynamic gaze flow", "formula_or_smiles": "Center=Authority | Thirds=Motion"},
    {"id": "ling-srs-21", "unit_id": "la6-architecture", "topic": "Beam Bending Failure wL²/8", "difficulty": "medium", "card_type": "Statics", "front": "Why does doubling horizontal stone lintel span L quadruple bending fracture stress quickly?", "back": "Midspan bending moment grows quadratically as M_max = wL²/8, stretching bottom stone fibers under fatal tension!", "hint": "Moment scales as span squared", "formula_or_smiles": "M_max = w · L² / 8"},
    {"id": "ling-srs-22", "unit_id": "la6-architecture", "topic": "Arch Horizontal Thrust H Formula", "difficulty": "medium", "card_type": "Statics", "front": "Write how outward lateral arch thrust H relates to distributed load w, span L, and crown rise h.", "back": "H = w L² / (8 h) — raising arch crown height h inversely slashes outward lateral kick H, letting Gothic vaults soar taller safely!", "hint": "Taller rise h cuts lateral push H", "formula_or_smiles": "H = w L² / (8 h)"},
    {"id": "ling-srs-23", "unit_id": "la6-architecture", "topic": "Gothic Flying Buttresses", "difficulty": "easy", "card_type": "Architecture", "front": "What structural job do stone Flying Buttresses outside Gothic cathedrals perform?", "back": "They catch diagonal lateral outward vault thrust cleanly overhead and dump it into outer heavy masonry piers—freeing interior walls for stained glass!", "hint": "External exoskeleton against outward kick", "formula_or_smiles": "Vault Kick H → Outer Pier"},
    {"id": "ling-srs-24", "unit_id": "la6-architecture", "topic": "Hooke's Inverted Catenary Theorem", "difficulty": "hard", "card_type": "Engineering", "front": "Explain Hooke's 1675 anagram insight connecting hanging chains cleanly to masonry domes (St. Paul's / Sagrada Família).", "back": "A freely hanging weighted chain exhibits pure tension with zero bending moment; inverting that exact hyperbolic cosine curve vertically yields pure compression!", "hint": "Flip pure-tension chain upside down", "formula_or_smiles": "y(x) = a cosh(x/a) → Pure Compression"},
]

LINGART_CANONS: list[dict[str, str]] = [
    {"name": "Pāṇini's Aṣṭādhyāyī (~500 BCE)", "value": "3,959 generative grammar rules", "meaning": "Formalized spoken Sanskrit compression cleanly millennia before modern compiler theory."},
    {"name": "Grimm's Consonant Shift (1822)", "value": "p→f, t→θ, k→h, d→t", "meaning": "Proved deep linguistic ancestry obeys blind regular sound laws rather than chaos."},
    {"name": "Pantheon Concrete Dome (125 CE)", "value": "43.3 m unreinforced oculus span", "meaning": "Graded lighter pumice aggregate upward + radial coffers to tame outward ring thrust cleanly."},
    {"name": "Chartres Pointed Vaults & Buttresses", "value": "~37 m interior stained-glass height", "meaning": "Pointed arch rise + exterior flying buttresses liberated Gothic stonework into luminous glass."},
    {"name": "Brunelleschi Perspective (1415)", "value": "Horizon Eye-Level & Vanishing Ray Geometry", "meaning": "Transformed Western painting & architectural drafting into exact Euclidean projection."},
]

LINGART_PARADOXES: list[dict[str, str]] = [
    {"title": "Colorless Green Ideas Sleep Furiously", "paradox": "Every word combination has zero semantic probability in real speech—yet native speakers perceive crisp grammatical perfection!", "resolution": "Syntax computes hierarchical phrase categories cleanly apart from real-world lexical likelihood."},
    {"title": "Pointed Arches Feel Delicate Yet Hold Higher Vaults", "paradox": "How could thin airy Gothic ribs punctured with huge windows stand TALLER than squat thick fortress Romanesque chapels?", "resolution": "Raising crown height h slashes horizontal kick H = wL²/(8h), while flying buttresses carry lateral forces outside the glass skin!"},
    {"title": "Strong Linguistic Determinism Fails Yet Language Nudges Focus", "paradox": "Can you fail to see blue without a separate word for blue?", "resolution": "No—color cones see identically, yet categorical vocabulary (e.g., Russian light/dark blue) speeds perceptual reaction margins."},
    {"title": "Hanging Upside Down Reveals Upright Strength", "paradox": "Why did Gaudí spend years hanging tiny birdshot bags on upside-down silk strings for Sagrada Família?", "resolution": "Every hanging tension curve becomes a zero-crack pure compression masonry column when mirrored vertically."},
]

LINGART_PIONEERS: list[dict[str, str]] = [
    {"id": "panini", "name": "Pāṇini", "era": "~500 BCE", "tradition": "Formal Grammar", "core_idea": "Authored the world's earliest formal generative linguistic meta-grammar prefiguring BNF compilers."},
    {"id": "saussure", "name": "Ferdinand de Saussure", "era": "1857–1913", "tradition": "Structural Linguistics", "core_idea": "Separated arbitrary Signifier/Signified pairing and Langue system rules from individual Parole speech."},
    {"id": "chomsky", "name": "Noam Chomsky", "era": "1928–Present", "tradition": "Generative Syntax", "core_idea": "Demonstrated unbounded hierarchical recursion and syntax autonomy beyond flat finite-state Markov models."},
    {"id": "brunelleschi", "name": "Filippo Brunelleschi", "era": "1377–1446", "tradition": "Perspective & Renaissance Dome", "core_idea": "Invented geometric 1-point linear perspective and engineered Florence's self-supporting herringbone brick cupola."},
    {"id": "gaudi", "name": "Antoni Gaudí", "era": "1852–1926", "tradition": "Catenary Bio-Architecture", "core_idea": "Turned hanging-chain statics and hyperbolic paraboloids into effortless stone vaults eliminating traditional flying buttresses."},
]

LINGART_GLOSSARY: list[dict[str, str]] = [
    {"term": "Formants (F1 / F2)", "category": "Acoustics", "intuition": "Resonant peak frequencies sculpted by vocal jaw height (F1) and tongue frontness (F2) distinguishing every vowel."},
    {"term": "Grimm's Law", "category": "Historical Linguistics", "intuition": "Regular First Germanic consonant shift turning PIE/Latin p, t, k, d systematically into English f, th, h, t."},
    {"term": "Constituency Tree", "category": "Syntax", "intuition": "Nested hierarchical grouping of phrases explaining structural ambiguity and matrix-head movement cleanly."},
    {"term": "Gricean Implicature", "category": "Pragmatics", "intuition": "Unspoken intended meaning inferred when a speaker conspicuously bends Quantity, Quality, Relation, or Manner."},
    {"term": "Flying Buttress", "category": "Architecture", "intuition": "Exterior stone bridge diverting outward roof-vault lateral thrust into heavy outer piers, freeing glass curtain walls."},
    {"term": "Catenary Arch", "category": "Structural Statics", "intuition": "Inverted hanging-chain cosh curve carrying vertical masonry gravity with nearly zero bending tensile cracks."},
]

LINGART_LIBRARY: list[dict[str, str]] = [
    {"title": "The Language Instinct", "author": "Steven Pinker", "category": "Linguistics Classic", "why": "Witty master tour of phonemes, syntax trees, child acquisition & cognitive grammar."},
    {"title": "The Power of Babel", "author": "John McWhorter", "category": "Language Evolution", "why": "Brings sound shifts, dialect branching, creoles & morphological drift vividly to life."},
    {"title": "Why Buildings Stand Up", "author": "Mario Salvadori", "category": "Structural Architecture", "why": "Crystal-clear physical intuition for stone lintels, Roman arches, Gothic ribs, domes & skyscrapers."},
    {"title": "Ways of Seeing / Interaction of Color", "author": "John Berger / Josef Albers", "category": "Visual Perception", "why": "Sharpens how perspective framing, contextual color contrast & gaze shape visual meaning."},
]


def get_full_lingart_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "lingart",
        "title": "Linguistics, Language & Visual Architecture",
        "subtitle": "IPA Formants, Grimm's Law, Syntax Parse Trees, Linear Perspective & Arch Statics",
        "units": LINGART_UNITS,
        "labs": LINGART_LABS,
        "quiz_questions": LINGART_QUIZ_QUESTIONS,
        "rubric_challenges": LINGART_RUBRIC_CHALLENGES,
        "srs_cards": LINGART_SRS_CARDS,
        "glossary": LINGART_GLOSSARY,
        "canons": LINGART_CANONS,
        "paradoxes": LINGART_PARADOXES,
        "pioneers": LINGART_PIONEERS,
        "library": LINGART_LIBRARY,
    }
