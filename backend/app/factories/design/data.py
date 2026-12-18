"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Visual Design, Typography & Color Science (design)."""

from __future__ import annotations

from typing import Any

DESIGN_UNITS: list[dict[str, Any]] = [
    {
        "id": "des1-color-perceptual",
        "code": "Unit 1",
        "title": "OKLCH vs. HSL, Gamma 2.2 & Perceptual Luminance",
        "subtitle": "Why HSL Lightness 50% Lies Across Yellow vs. Blue — and How Oklab Uniformizes Hue Sweeps",
        "duration_min": 22,
        "accent": "#f472b6",
        "description": (
            "Discover why computer color wheels deceive human cones! Compare legacy cylindrical HSL—where yellow glows 12x brighter than blue at identical L=50%—against CSS OKLCH calibrated cleanly to perceptual lightness."
        ),
        "key_concepts": [
            "sRGB Gamma 2.2 Encoding",
            "Cone M/L/S Spectral Sensitivity",
            "HSL Luminance Trap",
            "OKLCH Perceptual Uniformity",
            "P3 vs sRGB Gamut Clipping",
        ],
    },
    {
        "id": "des2-contrast-wcag",
        "code": "Unit 2",
        "title": "WCAG 2.1 Contrast Ratios, APCA Polarity & Accessible Dark Palettes",
        "subtitle": "Turning Relative Luminance Y = 0.21R + 0.72G + 0.07B into Reliable AA & AAA Legibility",
        "duration_min": 21,
        "accent": "#38bdf8",
        "description": (
            "Compute true linearized relative luminance ratios cleanly across dark slate and paper surfaces! Audit when saturated blues vanish at 1.98:1 while constant OKLCH lightness guarantees AA/AAA consistency across every hue."
        ),
        "key_concepts": [
            "Relative Luminance (0.21/0.72/0.07)",
            "WCAG AA (4.5:1) & AAA (7:1)",
            "Large Display 3:1 Rule",
            "Polar Dark vs Light Readability",
            "System Token Consistency",
        ],
    },
    {
        "id": "des3-type-scale",
        "code": "Unit 3",
        "title": "Modular Typographic Scales, Line Measure (cpl) & Leading Rhythm",
        "subtitle": "Geometric Multipliers (1.25 Major Third vs 1.618 Golden), 45–75 Chars & Eye-Return Anchoring",
        "duration_min": 22,
        "accent": "#fbbf24",
        "description": (
            "Stop picking font sizes randomly! Construct harmonic typographic hierarchies from base 16px bodies, tune Bringhurst's 45–75 character reading measure, and adjust line-height leading smoothly as columns widen."
        ),
        "key_concepts": [
            "Modular Ratio (1.25 / 1.618)",
            "H1-to-Body Contrast Ratio",
            "Bringhurst Measure (45–75 ch)",
            "Proportional Leading (Line-Height)",
            "Wall-of-Text Fatigue",
        ],
    },
    {
        "id": "des4-optical-grid",
        "code": "Unit 4",
        "title": "Optical Alignment, Overshoot, Kerning & 8px Baseline Grids",
        "subtitle": "Why Strictly Math-Centered Play Triangles Look Left-Shifted & Round O's Must Extend +2%",
        "duration_min": 21,
        "accent": "#34d399",
        "description": (
            "Human visual cortex measures optical mass, never bounding-box pixels! See why circular glyphs (O, C, S) and pointed triangles (A, V) overshoot baselines by ~2% and how 4px/8px baseline rhythm locks layouts tight."
        ),
        "key_concepts": [
            "Typographic Overshoot (~2%)",
            "Optical vs Bounding-Box Center",
            "Kerning & Negative Pair Pockets",
            "4px / 8px Baseline Snap",
            "Vertical Rhythm Congruence",
        ],
    },
    {
        "id": "des5-gestalt-hierarchy",
        "code": "Unit 5",
        "title": "Gestalt Proximity, Similarity, Common Region & Visual Hierarchy",
        "subtitle": "Inner vs. Outer Whitespace Ratios & Why Highlighting 60% of Cards Destroys Pop-Out Speed",
        "duration_min": 23,
        "accent": "#a855f7",
        "description": (
            "Direct a viewer's eye in under 250 ms without adding extra text labels! Contrast crisp outer-to-inner proximity gaps (4x ratio) and Common Region borders against flat soup grids and over-highlighted alert fatigue."
        ),
        "key_concepts": [
            "Law of Proximity Ratio",
            "Law of Common Region",
            "Similarity vs Contrast Cues",
            "Sparse Accent Pop-Out (<20%)",
            "Pre-Attentive Visual Scanning",
        ],
    },
    {
        "id": "des6-camera-optics",
        "code": "Unit 6",
        "title": "Thin-Lens Equations, f-Stops, Hyperfocal Distance & Bokeh",
        "subtitle": "How Aperture Blades, Focal Length & Sensor Crop Govern Circle of Confusion & Creamy Blur",
        "duration_min": 24,
        "accent": "#f97316",
        "description": (
            "Unify visual storytelling cleanly with optical wave/ray physics! Derive entrance pupil f/N, hyperfocal infinity focusing on 24mm f/11 landscapes, and ultra-thin 4.5 cm portrait planes at 85mm f/1.4."
        ),
        "key_concepts": [
            "Thin-Lens Equation (1/f = 1/u + 1/v)",
            "Circle of Confusion (CoC ~ 0.03mm)",
            "Hyperfocal Distance H",
            "Entrance Pupil (f / N) Bokeh",
            "Full-Frame vs APS-C Crop Equivalence",
        ],
    },
]

COLOR_PRESETS: list[dict[str, Any]] = [
    {
        "id": "hsl_blue_vs_yellow_trap",
        "label": "HSL Blue-vs-Yellow Trap (L=0.50 -> 1.98:1 Fail!)",
        "hue_deg": 240.0,
        "lightness": 0.50,
        "chroma": 0.14,
        "bg_hex_mode": "dark",
        "note": "At constant HSL L=50%, pure blue sinks to Y=0.067 (1.98:1 FAIL!) while yellow explodes 12x brighter (0.80+) across the same wheel.",
    },
    {
        "id": "oklch_uniform_palette",
        "label": "OKLCH Uniform Dark UI (L=0.72 -> AAA Contrast!)",
        "hue_deg": 250.0,
        "lightness": 0.72,
        "chroma": 0.14,
        "bg_hex_mode": "dark",
        "note": "Holding OKLCH L=0.72 holds perceived luminance and >7:1 AAA legibility smoothly across purples, teals, golds & pinks!",
    },
    {
        "id": "light_mode_accessible",
        "label": "Paper Light Ink (L=0.45 -> 7.30:1 AAA on White)",
        "hue_deg": 260.0,
        "lightness": 0.45,
        "chroma": 0.16,
        "bg_hex_mode": "light",
        "note": "On bright #f8fafc surfaces, lowering OKLCH L down to 0.45 guarantees crisp 7.3:1 ink contrast cleanly without graying out hue saturation.",
    },
    {
        "id": "low_contrast_failure",
        "label": "Murky Low-Contrast Fail (L=0.30 -> <2:1 Illegible)",
        "hue_deg": 220.0,
        "lightness": 0.30,
        "chroma": 0.10,
        "bg_hex_mode": "dark",
        "note": "Dark accents sitting near dark #0f172a backgrounds drop under 2.0:1 WCAG—unreadable for color-vision deficiency and sunny screens.",
    },
]

TYPE_PRESETS: list[dict[str, Any]] = [
    {
        "id": "editorial_major_third",
        "label": "Editorial Major Third (16px · 1.25x · 64ch -> Score >95)",
        "base_px": 16.0,
        "scale_ratio": 1.25,
        "line_height": 1.55,
        "measure_ch": 64.0,
        "grid_unit_px": 8.0,
        "note": "A 1.25x Major Third scale (3.05x H1/Body), 64-character measure, and 1.55 leading snap cleanly onto 8px rhythm for effortless reading.",
    },
    {
        "id": "wall_of_text_fatigue",
        "label": "Wall-of-Text Fatigue (110ch Wide + Tight 1.15x Leading)",
        "base_px": 16.0,
        "scale_ratio": 1.25,
        "line_height": 1.15,
        "measure_ch": 110.0,
        "grid_unit_px": 8.0,
        "note": "Long 110-character lines paired with tight 1.15 leading make readers lose track jumping back left across margins—crushing comfort!",
    },
    {
        "id": "flat_hierarchy_no_scale",
        "label": "Flat Hierarchy (1.067x Minor Second -> 1.38x H1/Body)",
        "base_px": 16.0,
        "scale_ratio": 1.067,
        "line_height": 1.50,
        "measure_ch": 60.0,
        "grid_unit_px": 8.0,
        "note": "Tiny 1.067 steps keep H1 barely 1.38x bigger than body text—forcing readers to work harder just spotting section boundaries.",
    },
    {
        "id": "golden_poster_display",
        "label": "Golden Poster Display (18px · 1.50x · 48ch Hero)",
        "base_px": 18.0,
        "scale_ratio": 1.50,
        "line_height": 1.45,
        "measure_ch": 48.0,
        "grid_unit_px": 8.0,
        "note": "Steep 1.50x Fifth scaling blasts hero display headlines to 7.59x body height for dramatic editorial covers and concise decks.",
    },
]

GESTALT_PRESETS: list[dict[str, Any]] = [
    {
        "id": "crisp_proximity_clusters",
        "label": "Crisp Proximity & Pop-Out (4.2x Outer Gap · 2/12 Accent)",
        "inner_gap_px": 10.0,
        "outer_gap_px": 42.0,
        "color_contrast": 0.85,
        "common_region": True,
        "accent_ratio": 0.16,
        "note": "Tight inner gaps paired with generous 42px cluster gaps plus 2/12 sparse accent badges make 3 groups pop effortlessly under ~200 ms!",
    },
    {
        "id": "uniform_grid_soup",
        "label": "Ambiguous Grid Soup (Equal 22px Gaps · Zero Region)",
        "inner_gap_px": 22.0,
        "outer_gap_px": 22.0,
        "color_contrast": 0.10,
        "common_region": False,
        "accent_ratio": 0.10,
        "note": "When inner and outer margins tie identically at 22px with weak contrast and no boxes, the eye wanders aimlessly across an unbroken wall.",
    },
    {
        "id": "everything_highlighted_noise",
        "label": "Everything Shouts Noise (67% Highlighted Badges!)",
        "inner_gap_px": 10.0,
        "outer_gap_px": 40.0,
        "color_contrast": 0.80,
        "common_region": True,
        "accent_ratio": 0.67,
        "note": "Highlighting 8 out of 12 tiles destroys pre-attentive pop-out! When everything wears bright alert colors, NOTHING stands out.",
    },
    {
        "id": "common_region_override",
        "label": "Common Region Rescue (Boxes Fix Tight Spacing)",
        "inner_gap_px": 24.0,
        "outer_gap_px": 26.0,
        "color_contrast": 0.25,
        "common_region": True,
        "accent_ratio": 0.16,
        "note": "Even with nearly flat 24px/26px gaps, enclosing cards in clear Common Region panels cleanly overrides weak spatial separation!",
    },
]

OPTICS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "portrait_85mm_bokeh",
        "label": "85mm f/1.4 Portrait Bokeh (DoF 4.5 cm · Creamy Blur!)",
        "focal_length_mm": 85.0,
        "aperture_f": 1.4,
        "subject_dist_m": 2.0,
        "sensor_crop": 1.0,
        "note": "Wide 60.7 mm entrance pupil isolates eyes across a razor-thin 4.0 cm plane while melting backgrounds >70x Circle of Confusion!",
    },
    {
        "id": "landscape_24mm_hyperfocal",
        "label": "24mm f/11 Hyperfocal Landscape (H=1.77m -> Sharp Infinity!)",
        "focal_length_mm": 24.0,
        "aperture_f": 11.0,
        "subject_dist_m": 2.0,
        "sensor_crop": 1.0,
        "note": "Focusing past hyperfocal H=1.77 m stretches sharpness continuously from 0.94 m foreground rocks all the way to infinity!",
    },
    {
        "id": "street_35mm_balanced",
        "label": "35mm f/4 Street Journalism (2.3m–4.2m Environmental Context)",
        "focal_length_mm": 35.0,
        "aperture_f": 4.0,
        "subject_dist_m": 3.0,
        "sensor_crop": 1.0,
        "note": "Classic 35mm documentary zone preserves 1.9 m environmental storytelling around your subject without losing natural focal separation.",
    },
    {
        "id": "telephoto_200mm_compression",
        "label": "200mm f/2.8 Wildlife Compression (Long Distance, Thin Plane)",
        "focal_length_mm": 200.0,
        "aperture_f": 2.8,
        "subject_dist_m": 8.0,
        "sensor_crop": 1.0,
        "note": "Huge 71.4 mm entrance pupil keeps just 26 cm crisp even from 8 meters away—compressing distant mountains behind portraits cleanly.",
    },
]

DESIGN_LABS: list[dict[str, Any]] = [
    {
        "id": "des-lab-1",
        "unit_id": "des1-color-perceptual",
        "title": "Lab 1: Expose the HSL Luminance Trap vs. OKLCH",
        "target_tab": "color-lab",
        "goal": "Compare flat OKLCH lightness across 12 hues against jagged HSL luminance spikes.",
        "steps": [
            {
                "id": "des-1-s1",
                "title": "Spot blue vs yellow deception in HSL",
                "instruction": "Load HSL Blue-vs-Yellow Trap (L=0.50) and compare HSL luminance swing (>0.70!) against OKLCH's tight curve.",
                "intuition": "Human M/L cones respond strongly to 555 nm yellow-green while blue S-cones contribute ~7% luminance weight.",
                "takeaway": "HSL 'Lightness' is pure RGB channel geometry, NOT human brightness!",
                "action": {"tab": "color-lab", "colorPreset": "hsl_blue_vs_yellow_trap"},
            },
            {
                "id": "des-1-s2",
                "title": "Uniformize hues in OKLCH",
                "instruction": "Switch to OKLCH Uniform Dark UI (L=0.72) and sweep Hue smoothly 0°..360° watching OKLCH Y stay steady.",
                "intuition": "Oklab maps cube-root cone compression into a perceptually flat lightness coordinate L.",
                "takeaway": "Build design tokens in OKLCH so hue swaps keep contrast balanced automatically.",
                "action": {"tab": "color-lab", "colorPreset": "oklch_uniform_palette"},
            },
            {
                "id": "des-1-s3",
                "title": "Detect wide-chroma sRGB clipping",
                "instruction": "Push Chroma C up toward 0.28 and note which neon shades trigger sRGB Gamut Clipping.",
                "intuition": "High-chroma greens and cyans sit outside legacy sRGB monitor triangles into Display P3.",
                "takeaway": "Clamp chroma or fall back cleanly so out-of-gamut colors don't lose contrast.",
                "action": {"tab": "color-lab", "colorPreset": "oklch_uniform_palette"},
            },
        ],
    },
    {
        "id": "des-lab-2",
        "unit_id": "des2-contrast-wcag",
        "title": "Lab 2: WCAG 2.1 Legibility Across Dark & Light Polarity",
        "target_tab": "color-lab",
        "goal": "Guarantee AA (>=4.5:1) and AAA (>=7.0:1) contrast budgets systematically.",
        "steps": [
            {
                "id": "des-2-s1",
                "title": "Fail murky low-contrast tokens",
                "instruction": "Select Murky Low-Contrast Fail (L=0.30 dark bg) -> observe WCAG FAIL (<2:1).",
                "intuition": "Relative luminance adds +0.05 floor glare offset, starving low-luminance deltas cleanly.",
                "takeaway": "Never judge dark-mode contrast by eye alone on dimmed glossy laptops.",
                "action": {"tab": "color-lab", "colorPreset": "low_contrast_failure"},
            },
            {
                "id": "des-2-s2",
                "title": "Lock AAA contrast on paper white",
                "instruction": "Select Paper Light Ink (L=0.45 light bg) and verify 7.3:1 AAA pass.",
                "intuition": "Reversing polarity flips target luminance smoothly while keeping hue identity intact.",
                "takeaway": "Test both light and dark surface contrast targets cleanly from OKLCH L bands.",
                "action": {"tab": "color-lab", "colorPreset": "light_mode_accessible"},
            },
            {
                "id": "des-2-s3",
                "title": "Rescue dark UI blue legibility",
                "instruction": "Take the L=0.50 HSL Blue Trap and slide L up past 0.68 in OKLCH until AA/AAA passes.",
                "intuition": "Raising OKLCH L brightens blue gently toward sky-indigo cleanly without washing out contrast.",
                "takeaway": "Saturated royal blues always need extra lightness lift on dark slate UIs.",
                "action": {"tab": "color-lab", "colorPreset": "hsl_blue_vs_yellow_trap"},
            },
        ],
    },
    {
        "id": "des-lab-3",
        "unit_id": "des3-type-scale",
        "title": "Lab 3: Modular Scales, Bringhurst Measure & Fatigue Traps",
        "target_tab": "type-lab",
        "goal": "Tune typographic ratio, measure cpl & line-height rhythm for effortless reading.",
        "steps": [
            {
                "id": "des-3-s1",
                "title": "Benchmark balanced editorial type",
                "instruction": "Load Editorial Major Third (16px, r=1.25, 64ch) and confirm >95/100 readability.",
                "intuition": "45–75 character columns align neatly with smooth eye return-sweeps and crisp 3.05x H1 contrast.",
                "takeaway": "Major Third 1.25x scales gracefully across body text, cards, and section headers.",
                "action": {"tab": "type-lab", "typePreset": "editorial_major_third"},
            },
            {
                "id": "des-3-s2",
                "title": "Trigger wall-of-text collapse",
                "instruction": "Switch to Wall-of-Text Fatigue (110ch wide, 1.15 leading) and watch score drop cleanly.",
                "intuition": "Overwide paragraphs force readers' eyes to re-scan lines repeatedly without wide vertical tracks.",
                "takeaway": "Wider measures always demand generous line-height OR capping max-width around 65ch.",
                "action": {"tab": "type-lab", "typePreset": "wall_of_text_fatigue"},
            },
            {
                "id": "des-3-s3",
                "title": "Spot flat hierarchy blindness",
                "instruction": "Load Flat Hierarchy (1.067x Minor Second) where H1 shrinks down to 1.38x body.",
                "intuition": "When H1 and body look nearly equal size, skimmers cannot tell titles from subheads.",
                "takeaway": "Use >=1.20x ratios (or >=2.0x H1/Body) so headlines anchor structure instantly.",
                "action": {"tab": "type-lab", "typePreset": "flat_hierarchy_no_scale"},
            },
        ],
    },
    {
        "id": "des-lab-4",
        "unit_id": "des4-optical-grid",
        "title": "Lab 4: 8px Baseline Snap & Optical Overshoot Craft",
        "target_tab": "type-lab",
        "goal": "Align geometric type sizes onto clean 4px/8px vertical grids while preserving optical balance.",
        "steps": [
            {
                "id": "des-4-s1",
                "title": "Compare raw vs 8px baseline line heights",
                "instruction": "Inspect the Snapped Line Height and +2% Optical Overshoot table under Golden Poster Display (1.50x).",
                "intuition": "Rounding line boxes to multiples of 8px keeps side-by-side multi-column cards aligned evenly.",
                "takeaway": "Lock line-height boxes onto 4px/8px baselines while letting circular glyphs overshoot +2%!",
                "action": {"tab": "type-lab", "typePreset": "golden_poster_display"},
            },
            {
                "id": "des-4-s2",
                "title": "Switch between 4px dense UI and 8px editorial grid",
                "instruction": "Adjust Grid Unit slider from 8px down to 4px and note finer half-step vertical snaps.",
                "intuition": "4px sub-grids give compact dashboard pills breathing room without breaking overall rhythm.",
                "takeaway": "Use 8px for primary spacing/leading and 4px solely for dense micro-badges.",
                "action": {"tab": "type-lab", "typePreset": "editorial_major_third"},
            },
            {
                "id": "des-4-s3",
                "title": "Measure overshoot scaling across display sizes",
                "instruction": "Check H1 overshoot_px at 7.59x scale (~2.7 px!), explaining why rounded headlines shift past flat rules.",
                "intuition": "Round crests touch cap-height at just one geometric tangent point, shrinking perceived weight.",
                "takeaway": "Optical overshoot +2% keeps O, C, S and triangles visually level with flat H and E stems.",
                "action": {"tab": "type-lab", "typePreset": "golden_poster_display"},
            },
        ],
    },
    {
        "id": "des-lab-5",
        "unit_id": "des5-gestalt-hierarchy",
        "title": "Lab 5: Gestalt Clustering, Common Region & Alert Fatigue",
        "target_tab": "gestalt-lab",
        "goal": "Cut visual scan times with proximity whitespace ratios and sparse focal highlights.",
        "steps": [
            {
                "id": "des-5-s1",
                "title": "Compare crisp clustering vs soup grids",
                "instruction": "Contrast Crisp Proximity Clusters (4.2x ratio, ~200 ms scan) against Ambiguous Grid Soup (1.0x ratio).",
                "intuition": "Retina grouping cells fire instantaneously when inter-group margin dwarfs intra-group margin >=2x.",
                "takeaway": "White space IS structural glue: outer margin > 2x inner padding beats noisy borders!",
                "action": {"tab": "gestalt-lab", "gestaltPreset": "uniform_grid_soup"},
            },
            {
                "id": "des-5-s2",
                "title": "Destroy hierarchy via 67% over-highlighting",
                "instruction": "Select Everything Shouts Noise (67% accent badges) and watch popout score crash!",
                "intuition": "Pre-attentive feature pop-out requires rare targets (<20%); dense badges force slow serial reading.",
                "takeaway": "Keep high-chroma accents strictly under ~15–20% of UI surface area.",
                "action": {"tab": "gestalt-lab", "gestaltPreset": "everything_highlighted_noise"},
            },
            {
                "id": "des-5-s3",
                "title": "Override weak spacing with Common Region",
                "instruction": "Select Common Region Rescue (inner=24px, outer=26px, Region ON) to see cards organize cleanly.",
                "intuition": "Explicit enclosure containers dominate subtle spacing ties cleanly when screens get dense.",
                "takeaway": "Use Common Region cards when responsive grids compress outer whitespace.",
                "action": {"tab": "gestalt-lab", "gestaltPreset": "common_region_override"},
            },
        ],
    },
    {
        "id": "des-lab-6",
        "unit_id": "des6-camera-optics",
        "title": "Lab 6: Lens Bokeh, Hyperfocal Infinity & Sensor Crop",
        "target_tab": "optics-lab",
        "goal": "Compute sharp Depth-of-Field zones, hyperfocal distances & background CoC blur ratios.",
        "steps": [
            {
                "id": "des-6-s1",
                "title": "Isolate portraits with 85mm f/1.4 razor DoF",
                "instruction": "Load 85mm f/1.4 Portrait Bokeh (s=2.0m) -> check DoF = 4.0 cm and massive bokeh blur >70x CoC!",
                "intuition": "Long focal length divided by wide f/1.4 aperture creates a huge 60.7 mm light cone shrinking sharp zone to eyelashes.",
                "takeaway": "Physical entrance pupil (f/N) drives absolute background blur cone geometry.",
                "action": {"tab": "optics-lab", "opticsPreset": "portrait_85mm_bokeh"},
            },
            {
                "id": "des-6-s2",
                "title": "Lock landscape infinity via Hyperfocal distance",
                "instruction": "Select 24mm f/11 Hyperfocal Landscape -> notice subject 2.0m >= H (1.77m) puts far horizon cleanly to infinity!",
                "intuition": "Focusing precisely at H sets the rear Circle of Confusion tangent to infinity rays while sharp near limits start at H/2.",
                "takeaway": "Focus at Hyperfocal Distance H to keep foreground wildflowers AND distant peaks crisp!",
                "action": {"tab": "optics-lab", "opticsPreset": "landscape_24mm_hyperfocal"},
            },
            {
                "id": "des-6-s3",
                "title": "Test 1.5x APS-C & 2.0x MFT sensor crop impact",
                "instruction": "Sweep Sensor Crop slider toward 2.0x at fixed 35mm lens -> watch equivalent FOV tighten to 70mm!",
                "intuition": "Smaller sensors crop central angle of view and demand tighter CoC limits (0.015mm vs 0.030mm).",
                "takeaway": "Crop factor scales equivalent field of view AND effective background blur depth equally.",
                "action": {"tab": "optics-lab", "opticsPreset": "street_35mm_balanced"},
            },
        ],
    },
]

DESIGN_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "des-q1",
        "unit_id": "des1-color-perceptual",
        "question": "Why does setting HSL Lightness = 50% make pure Yellow look far brighter than pure Blue on screen?",
        "options": [
            "HSL Lightness averages raw RGB channels blindly, ignoring human M/L cones' ~12x stronger sensitivity to green/yellow vs blue",
            "Blue pixels refresh at half monitor voltage",
            "sRGB omits blue wavelengths entirely",
            "Yellow always triggers browser subpixel smoothing",
        ],
        "correct_index": 0,
        "explanation": "Human luminance weights Y = 0.2126 R + 0.7152 G + 0.0722 B overwhelmingly favor green/yellow over blue—fixing this is why OKLCH exists!",
    },
    {
        "id": "des-q2",
        "unit_id": "des1-color-perceptual",
        "question": "What key advantage does CSS oklch(L C H) offer design systems compared to legacy hsl(H S L)?",
        "options": [
            "Changing Hue H cleanly preserves perceived brightness L and contrast ratios across the entire rainbow",
            "OKLCH compresses JPEGs automatically by 50%",
            "OKLCH eliminates need for white backgrounds",
            "HSL handles wide P3 monitors better than OKLCH",
        ],
        "correct_index": 0,
        "explanation": "Oklab transforms cone responses into uniform perceptual L, C, and H coordinates so rainbow badges share matching visual weight.",
    },
    {
        "id": "des-q3",
        "unit_id": "des2-contrast-wcag",
        "question": "What minimum WCAG 2.1 contrast ratio is required cleanly for standard body text (Level AA) vs enhanced Level AAA?",
        "options": [
            "4.5:1 for AA body text and 7.0:1 for AAA enhanced legibility (with 3.0:1 allowed only for Large display headings)",
            "1.5:1 for AA and 2.0:1 for AAA",
            "10:1 minimum for all icons",
            "Exact 21:1 pure black/white always",
        ],
        "correct_index": 0,
        "explanation": "WCAG specifies 4.5:1 (AA) for normal body copy, 3.0:1 for large display/bold headings, and 7.0:1 for AAA accessibility.",
    },
    {
        "id": "des-q4",
        "unit_id": "des2-contrast-wcag",
        "question": "In IEC sRGB relative luminance Y = 0.2126 R_lin + 0.7152 G_lin + 0.0722 B_lin, why must encoded RGB values be linearized (gamma ~2.4) first?",
        "options": [
            "sRGB nonlinear gamma packs extra steps into dark shadows matching human perception, whereas physical photon power adds linearly!",
            "Gamma linearization lowers green contrast manually",
            "Displays output logarithmic hues strictly",
            "Only Mac laptops use gamma 2.4",
        ],
        "correct_index": 0,
        "explanation": "Gamma encoding saves bit precision in dark tones; reversing gamma recovers physical light intensity needed for accurate ratios.",
    },
    {
        "id": "des-q5",
        "unit_id": "des3-type-scale",
        "question": "According to classic typographic craft (Bringhurst), what body line length (measure) minimizes eye-return fatigue on long articles?",
        "options": [
            "Roughly 45 to 75 characters per line (~60–66 ch ideal)",
            "10 to 20 characters per line",
            "120 to 160 full-monitor characters",
            "Exactly 256 pixels regardless of font size",
        ],
        "correct_index": 0,
        "explanation": "Narrow lines break reading flow every word, while 100+ char lines cause eyes to lose the next line jumping left.",
    },
    {
        "id": "des-q6",
        "unit_id": "des3-type-scale",
        "question": "What goes wrong typographically when a UI scales headings with tiny 1.067x steps (H1/Body = 1.38x) across a flat layout?",
        "options": [
            "Flat hierarchy blurs distinctions between titles, subheads & body text unless heavy weight/color compensates",
            "1.067x makes H1 taller than 100px automatically",
            "Baseline grids stop dividing cleanly by 4px",
            "Measure narrows below 20 characters",
        ],
        "correct_index": 0,
        "explanation": "Without clear >=2x structural size contrast (like 1.25x Major Third -> 3.05x H1/Body), skimmers struggle to parse document outline.",
    },
    {
        "id": "des-q7",
        "unit_id": "des4-optical-grid",
        "question": "Why do circular letters ('O', 'C', 'S') and pointed glyphs ('A', 'V') slightly overshoot flat baseline and cap-height lines by ~1.5–2%?",
        "options": [
            "Curves/points touch horizontal guidelines at a single zero-area tangent point, making them look shorter unless compensated optically!",
            "Monitors round SVG coordinates upward blindly",
            "Font engines lack floating-point decimal support",
            "Overshoot hides kerning pairs in italics",
        ],
        "correct_index": 0,
        "explanation": "Optical weight equals pixel area near the edge; subtle ~2% overshoot makes round and flat letters appear identical in height.",
    },
    {
        "id": "des-q8",
        "unit_id": "des4-optical-grid",
        "question": "Why does snapping a geometric Play Triangle (pointing right) strictly to its bounding-box center inside a circular button look misaligned?",
        "options": [
            "A triangle's visual center of mass sits one-third from its heavy left base rather than at half its bounding-box width!",
            "Triangles always shift diagonally under CSS flexbox",
            "Circles lack symmetry across vertical axes",
            "Browser subpixels double-draw left triangle edges",
        ],
        "correct_index": 0,
        "explanation": "Optical centering nudges rightward-heavy Play triangles right toward their centroid of area (~5–8% of width).",
    },
    {
        "id": "des-q9",
        "unit_id": "des5-gestalt-hierarchy",
        "question": "Inside a card grid, why is outer group margin >= 2x inner item padding usually cleaner than wrapping every single element in heavy boxes?",
        "options": [
            "Gestalt Law of Proximity exploits clear whitespace ratios to fuse clusters effortlessly with far lower visual clutter",
            "White space breaks WCAG contrast thresholds",
            "Proximity works only on portrait mobile screens",
            "Borders stop CSS Flexbox from wrapping",
        ],
        "correct_index": 0,
        "explanation": "Generous outer-to-inner whitespace separation cleanly creates structural grouping without noisy border lines.",
    },
    {
        "id": "des-q10",
        "unit_id": "des5-gestalt-hierarchy",
        "question": "What happens to user scan speed when a dashboard applies bright high-chroma accent badges onto 65% of cards at once?",
        "options": [
            "Pre-attentive visual pop-out collapses completely—forcing slow serial reading because when everything shouts, nothing stands out!",
            "Scan speed improves linearly with accent percentage",
            "Gestalt Common Region turns off automatically",
            "WCAG AA contrast rises past 21:1",
        ],
        "correct_index": 0,
        "explanation": "Pop-out relies on stark feature scarcity (~10–20% highlighted items); dense badges ruin salience.",
    },
    {
        "id": "des-q11",
        "unit_id": "des6-camera-optics",
        "question": "In camera optics, what does focusing a 24mm f/11 wide-angle lens specifically at Hyperfocal Distance H (~1.77 m) accomplish?",
        "options": [
            "Stretches acceptable sharp focus cleanly from H/2 (~0.94 m) all the way to infinity simultaneously!",
            "Produces razor-thin 4 cm portrait bokeh",
            "Doubles physical sensor crop factor",
            "Removes chromatic aberration via software",
        ],
        "correct_index": 0,
        "explanation": "Hyperfocal focusing puts infinity precisely at the far edge of your acceptable Circle of Confusion while pulling near sharpness down to ~H/2.",
    },
    {
        "id": "des-q12",
        "unit_id": "des6-camera-optics",
        "question": "Comparing 85mm f/1.4 at 2.0m against 24mm f/1.4 at 2.0m, which melts distant backgrounds dramatically more and why?",
        "options": [
            "85mm f/1.4 — its much larger physical entrance pupil (60.7 mm vs 17.1 mm) narrows Depth of Field and swells background bokeh circles quadratically with focal length!",
            "24mm f/1.4 — wide angles compress backgrounds tighter",
            "Identical bokeh because both use f/1.4",
            "Smaller sensors create wider background bokeh",
        ],
        "correct_index": 0,
        "explanation": "Blur disc size scales with (f^2 / N) = f * (f/N), giving telephoto wide-aperture lenses dramatically creamier background separation.",
    },
]

DESIGN_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "des-r1",
        "unit_id": "des1-color-perceptual",
        "topic": "Perceptual OKLCH vs Cylindrical HSL Color Models",
        "prompt": "Explain why switching UI tag colors across Hues at fixed HSL L=50% breaks dark-mode readability and how OKLCH solves it cleanly.",
        "rubric_criteria": [
            "Cites human M/L cone dominance (~0.715 G vs ~0.072 B luminance weight)",
            "Contrasts yellow glowing brightly against blue failing dark WCAG at identical HSL L=50%",
            "Explains OKLCH maps cube-root cone curves into uniform perceptual L",
        ],
        "model_answer": "HSL treats raw R, G, and B symmetrically even though human M/L cones perceive yellow-green ~12x brighter than blue. Thus hsl(240,85%,50%) drops near 1.98:1 contrast on dark backgrounds while hsl(60,85%,50%) glares. OKLCH applies nonlinear cone/Lms transforms so holding L=0.72 yields uniform perceived brightness and predictable WCAG contrast across hues.",
    },
    {
        "id": "des-r2",
        "unit_id": "des2-contrast-wcag",
        "topic": "Linearized Luminance & WCAG Accessibility Budgeting",
        "prompt": "Walk through converting sRGB hex values into WCAG 2.1 contrast ratios and explain AA vs AAA polarity tradeoffs across dark and light modes.",
        "rubric_criteria": [
            "Notes gamma ~2.4 sRGB-to-linear reversal precedes luminance summation",
            "States (L_hi + 0.05) / (L_lo + 0.05) contrast formula cleanly",
            "Identifies 4.5:1 AA normal vs 7.0:1 AAA & 3.0:1 Large thresholds",
        ],
        "model_answer": "Monitors apply ~2.4 gamma compression to pack dark bits where eyes are sensitive, so computing luminance Y = 0.2126R_lin + 0.7152G_lin + 0.0722B_lin requires linearizing first. WCAG adds +0.05 ambient glare offset ((Y_hi+0.05)/(Y_lo+0.05)), checking >=4.5:1 for AA copy, >=3:1 for large display headings, and >=7:1 for AAA across both dark slate and paper light ink.",
    },
    {
        "id": "des-r3",
        "unit_id": "des3-type-scale",
        "topic": "Modular Scale Ratios, Line Measure & Leading",
        "prompt": "Diagnose what fails in 110ch tight-leading essays vs 1.067x flat type hierarchies, and how geometric scales + measure restore rhythm.",
        "rubric_criteria": [
            "Cites 45–75 ch ideal reading measure preventing return-sweep errors",
            "Explains wider measures require looser leading (1.5–1.65)",
            "Contrasts 1.067x flat titles against 1.25x Major Third >=2x H1/Body contrast",
        ],
        "model_answer": "Lines stretching past 80–110 characters fatigue horizontal saccades, especially with tight 1.15 leading that pulls adjacent lines together cleanly into a 'wall of text.' Simultaneously, 1.067x ratios compress H1 to 1.38x body height, destroying scannable outline hierarchy. Pairing a 1.25x Major Third ratio with 60–65ch measures and ~1.55 leading creates effortless eye tracking.",
    },
    {
        "id": "des-r4",
        "unit_id": "des4-optical-grid",
        "topic": "Optical Centering, Glyphs Overshoot & Baseline Grids",
        "prompt": "Explain why typography demands +2% overshoot on 'O' and Play icons require rightward nudges despite rigid 8px structural grids.",
        "rubric_criteria": [
            "Explains curved/pointed tangent contact shrinks visual area at guidelines",
            "Identifies asymmetric triangle centroid of mass vs bounding-box width",
            "Reconciles 8px baseline vertical rhythm with micro-optical nudges",
        ],
        "model_answer": "Geometric height only touches cap-height at one point on circular/pointed glyphs ('O','A','V'), so strict mathematical alignment looks sunken unless lifted ~2% past flat 'H' stems. Similarly, Play triangles carry heavier left mass at base x=0 and look shifted left in bounding-box center unless nudged toward their centroid—all while line boxes stay cleanly snapped on 8px grids.",
    },
    {
        "id": "des-r5",
        "unit_id": "des5-gestalt-hierarchy",
        "topic": "Gestalt Grouping & Sparse Pre-Attentive Pop-Out",
        "prompt": "Design a dense dashboard card grid using Gestalt Proximity vs Common Region while avoiding the 'everything shouts' highlight trap.",
        "rubric_criteria": [
            "Uses outer group margin >= 2x inner padding ratio via Law of Proximity",
            "Explains when Common Region boxes rescue compressed responsive grids",
            "Limits high-chroma accents <20% to preserve <250ms pre-attentive pop-out",
        ],
        "model_answer": "Keeping outer cluster gaps >=3–4x wider than inner padding groups controls naturally with zero extra ink lines; when tight responsive layouts shrink outer spacing, Common Region borders rescue clarity. Crucially, confining high-chroma badges to <15–20% preserves instant pre-attentive pop-out rather than forcing serial scanning across 65% highlighted badges.",
    },
    {
        "id": "des-r6",
        "unit_id": "des6-camera-optics",
        "topic": "Thin-Lens Depth of Field, Entrance Pupil & Hyperfocal Distance",
        "prompt": "Compare the physical optical rules governing an 85mm f/1.4 shallow portrait against a 24mm f/11 hyperfocal landscape.",
        "rubric_criteria": [
            "Relates physical entrance pupil (f/N) and quadratic focal scaling to bokeh CoC",
            "Defines Circle of Confusion (0.030mm / crop) as sharpness threshold",
            "Explains hyperfocal focusing H stretches far focus cleanly to infinity",
        ],
        "model_answer": "Blur circle diameter scales with (f^2 / N) * |d - s| / d. At 85mm f/1.4, a wide 60.7 mm entrance pupil restricts focus inside a 4.0 cm band while bursting background bokeh past 70x CoC. Conversely, stopping a 24mm wide lens down to f/11 shrinks the pupil to 2.2 mm, dropping hyperfocal H to 1.77 m so focusing slightly past H renders everything from ~0.94 m to infinity sharp.",
    },
]

DESIGN_LANDMARKS: list[dict[str, str]] = [
    {"title": "1931 CIE Chromaticity & Luminance Function V(λ)", "finding": "Mapped standard human observer M/L/S cone sensitivity proving green/yellow dominates luminosity while blue carries minimal luminance weight.", "lesson": "Physical brightness depends on cone-weighted spectral energy—never symmetric RGB arithmetic!"},
    {"title": "2020 Björn Ottosson — Oklab & OKLCH Color Space", "finding": "Replaced brittle cylindrical HSL and warped CIELAB blue turns with a clean LMS cube-root matrix delivering flat lightness across hues.", "lesson": "Modern CSS design systems standardize tokens in OKLCH so themes scale contrast predictably."},
    {"title": "1923–1930 Max Wertheimer & Gestalt School", "finding": "Demonstrated pre-attentive grouping laws (Proximity, Similarity, Common Region, Closure) govern perception milliseconds before conscious reading.", "lesson": "Good layouts organize meaning cleanly via spatial relationships before users read a word."},
    {"title": "1969 Josef Müller-Brockmann — Swiss International Style Grids", "finding": "Formalized modular typographic baseline grids pairing mathematical clarity with objective asymmetrical hierarchy.", "lesson": "Consistent rhythm frees visual attention cleanly for high-signal content over decoration."},
    {"title": "1992 Robert Bringhurst — Elements of Typographic Style", "finding": "Codified the 45–75 character reading measure, modular harmonic scale progressions, and proportional leading.", "lesson": "Readable prose balances character measure width seamlessly against vertical line-height space."},
    {"title": "Thin-Lens Ray & Abbe Entrance-Pupil Optics", "finding": "Proved Circle-of-Confusion blur cones depend cleanly on entrance pupil diameter f/N, focus distance & sensor crop size.", "lesson": "True optical physics unifies bokeh isolation and landscape hyperfocal sharpness cleanly in one model."},
]

DESIGN_LIBRARY: list[dict[str, str]] = [
    {"title": "The Elements of Typographic Style", "author": "Robert Bringhurst", "category": "Typography Classic", "why": "Gold-standard deep dive into measure, modular harmonic scales, optical overshoot & page proportions."},
    {"title": "Interaction of Color", "author": "Josef Albers", "category": "Perceptual Color Science", "why": "Unforgettable experiments proving humans perceive color relationally—grounding OKLCH & WCAG."},
    {"title": "Grid Systems in Graphic Design", "author": "Josef Müller-Brockmann", "category": "Layout & Swiss Grids", "why": "Master blueprint for multi-column editorial alignment, baseline congruence & clarity."},
    {"title": "Universal Principles of Design", "author": "William Lidwell et al.", "category": "Cognitive Visual Laws", "why": "Clean cross-reference uniting Gestalt grouping, Von Restorff pop-out & hierarchy science."},
]

DESIGN_GLOSSARY: list[dict[str, str]] = [
    {"term": "OKLCH", "definition": "Perceptual cylindrical color space (Lightness L, Chroma C, Hue H) derived from human Oklab cone LMS matrices."},
    {"term": "HSL Luminance Trap", "definition": "Defect in naive HSL cylinders making yellow ~12x brighter than blue at identical nominal L=50%."},
    {"term": "Gamma 2.2 / sRGB Transfer", "definition": "Nonlinear brightness encoding concentrating bit depth in dark shadows; must linearize before luminance math."},
    {"term": "Relative Luminance (Y)", "definition": "Normalized linear brightness 0.2126 R_lin + 0.7152 G_lin + 0.0722 B_lin weighting human M/L/S cones."},
    {"term": "WCAG AA / AAA Contrast", "definition": "Minimum foreground-background luminance ratios: 4.5:1 (AA text), 3.0:1 (Large), and 7.0:1 (AAA)."},
    {"term": "Gamut Clipping", "definition": "Clamping vibrant high-chroma OKLCH shades that exceed legacy sRGB cube bounds (requiring P3 or fallback)."},
    {"term": "Modular Type Scale", "definition": "Geometric progression (base * ratio^k, e.g. 1.25x Major Third) spacing body through hero headlines harmoniously."},
    {"term": "Measure (cpl)", "definition": "Line length measured in characters; 45–75 ch cuts return-sweep errors and reading fatigue cleanly."},
    {"term": "Leading (Line-Height)", "definition": "Vertical baseline-to-baseline spacing scaling roughly 1.4x–1.65x wider as line measure lengthens."},
    {"term": "Optical Overshoot", "definition": "Extending round ('O') and pointed ('A') glyphs ~2% past flat guidelines so heights feel visually equal."},
    {"term": "Optical Centering", "definition": "Placing asymmetric shapes (Play arrows) by visual center of mass rather than raw bounding-box halves."},
    {"term": "8px Baseline Grid", "definition": "Vertical structural cadence snapping spacing and line heights onto multiples of 4px or 8px cleanly."},
    {"term": "Gestalt Proximity Ratio", "definition": "Outer cluster gap divided by inner item gap; ratios >= 2x group items clearly without extra borders."},
    {"term": "Law of Common Region", "definition": "Shared containers or borders binding enclosed elements together strongly even when spacing grows tight."},
    {"term": "Pre-Attentive Pop-Out", "definition": "Instantaneous parallel detection (<250 ms) of sparse distinct accents (<20%), destroyed by excessive badges."},
    {"term": "Circle of Confusion (CoC)", "definition": "Maximum blurred spot diameter (~0.030 mm on Full-Frame) perceived acceptably sharp on a print/sensor."},
    {"term": "Hyperfocal Distance (H)", "definition": "Closest focus setting keeping distant infinity rays acceptably sharp—pulling near focus down to ~H/2."},
    {"term": "Entrance Pupil (f / N)", "definition": "Apparent aperture opening governing light-cone angle, shallow portrait planes & creamy background bokeh."},
]

DESIGN_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "fv-wlo8yVhk",
        "title": "Your Colors Suck (It's Not Your Fault)",
        "channel": "Acerola",
        "focus": "sRGB gamma curves, human cone perception & Oklab / OKLCH uniformity",
    },
    {
        "youtube_id": "sByzHoiYFX0",
        "title": "Beginning Graphic Design: Typography",
        "channel": "GCFLearnFree",
        "focus": "Typographic hierarchy, serif/sans pairing, kerning, tracking & leading",
    },
    {
        "youtube_id": "a5KYlHNKQB8",
        "title": "Beginning Graphic Design: Layout & Composition",
        "channel": "GCFLearnFree",
        "focus": "Proximity grouping, white space, alignment, contrast & repetition",
    },
    {
        "youtube_id": "bMLBs3uaQvw",
        "title": "How Aperture & Depth of Field Work",
        "channel": "Camera Lens Optics",
        "focus": "Thin-lens light rays, focal planes, f-stops & Circle of Confusion blur",
    },
]

DESIGN_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "des-c1", "unit_id": "des1-color-perceptual", "topic": "HSL Blue-Yellow Trap", "difficulty": "easy", "card_type": "intuition", "front": "At identical HSL Lightness L=50%, why does Yellow glow ~12x brighter to human eyes than Blue?", "back": "HSL weights R,G,B linearly equally, ignoring human M/L cones weighting ~93% on green/red vs ~7% on blue S-cones!", "hint": "Y = 0.21R + 0.72G + 0.07B.", "formula_or_smiles": "HSL L=50%: Yellow >> Blue"},
    {"id": "des-c2", "unit_id": "des1-color-perceptual", "topic": "OKLCH Perceptual L", "difficulty": "easy", "card_type": "concept", "front": "What makes CSS oklch(L C H) superior to hsl() when swapping hues across categorical badges?", "back": "Holding OKLCH L fixed keeps perceived brightness AND contrast ratios uniform around the entire hue wheel cleanly!", "hint": "Flat perceptual L across H.", "formula_or_smiles": "OKLCH: Uniform L across Hue"},
    {"id": "des-c3", "unit_id": "des1-color-perceptual", "topic": "sRGB Gamma Transfer", "difficulty": "medium", "card_type": "formula", "front": "Why must encoded sRGB values pass through ~2.4 gamma linearization BEFORE summing relative luminance?", "back": "Gamma reserves extra bits for dark shadow discrimination; real light intensity adds only in linear photon space!", "hint": "Perceptual storage vs physical light.", "formula_or_smiles": "c_lin ≈ c^2.4 before Y"},
    {"id": "des-c4", "unit_id": "des1-color-perceptual", "topic": "Gamut Clipping", "difficulty": "medium", "card_type": "concept", "front": "What occurs when wide-gamut high-chroma OKLCH green/cyan values exceed [0, 1] inside sRGB monitors?", "back": "Out-of-gamut sRGB clipping clamps channels—necessitating P3 gamut detection or lowering Chroma cleanly.", "hint": "P3 triangle > sRGB cube.", "formula_or_smiles": "C high -> sRGB Clip"},
    {"id": "des-c5", "unit_id": "des1-color-perceptual", "topic": "Oklab LMS Matrix", "difficulty": "hard", "card_type": "concept", "front": "Which physiological transformation underpins Björn Ottosson's 2020 Oklab space?", "back": "Linear sRGB -> M1 cone LMS response -> cube root l^(1/3) nonlinearity -> M2 opponent Lightness, Green-Red (a) & Blue-Yellow (b)!", "hint": "Cube-root opponent cones.", "formula_or_smiles": "RGB -> LMS -> LMS^(1/3) -> Lab"},
    {"id": "des-c6", "unit_id": "des1-color-perceptual", "topic": "Muddy Gradients", "difficulty": "easy", "card_type": "intuition", "front": "Why do linear RGB gradients between red and cyan or blue and yellow pass through an ugly gray dead zone?", "back": "Straight RGB chords slice close to desaturated neutral centers, whereas OKLCH interpolation rides high-chroma arc paths smoothly!", "hint": "Straight sRGB line cuts center gray.", "formula_or_smiles": "in oklch beats RGB chord"},

    # Unit 2
    {"id": "des-c7", "unit_id": "des2-contrast-wcag", "topic": "Relative Luminance Formula", "difficulty": "medium", "card_type": "formula", "front": "Write the IEC / WCAG 2.1 relative luminance equation Y from linearized RGB.", "back": "Y = 0.2126 * R_lin + 0.7152 * G_lin + 0.0722 * B_lin (note green contributes >71% weight!).", "hint": "21% Red, 72% Green, 7% Blue.", "formula_or_smiles": "Y = .2126R + .7152G + .0722B"},
    {"id": "des-c8", "unit_id": "des2-contrast-wcag", "topic": "WCAG Contrast Thresholds", "difficulty": "easy", "card_type": "formula", "front": "State the exact WCAG 2.1 contrast ratio floors for AA normal text, AAA enhanced text & AA Large headings.", "back": "AA normal >= 4.5:1, AAA enhanced >= 7.0:1, and Large display (>=18pt / 14pt bold) >= 3.0:1.", "hint": "4.5 / 7.0 / 3.0.", "formula_or_smiles": "AA=4.5 | AAA=7.0 | Large=3.0"},
    {"id": "des-c9", "unit_id": "des2-contrast-wcag", "topic": "WCAG Ratio Offset", "difficulty": "medium", "card_type": "formula", "front": "Why does WCAG Contrast = (Y_light + 0.05) / (Y_dark + 0.05) add +0.05 to numerator and denominator?", "back": "Models ambient room screen reflection flare (~5% stray glare) so pure black on dark gray doesn't divide by zero toward infinite ratios!", "hint": "Prevents divide-by-zero & mirrors screen glare.", "formula_or_smiles": "(Y1 + 0.05) / (Y2 + 0.05)"},
    {"id": "des-c10", "unit_id": "des2-contrast-wcag", "topic": "Dark Mode Blue Trap", "difficulty": "easy", "card_type": "intuition", "front": "Why do saturated dark-blue text links fail 4.5:1 legibility on #0f172a slate backgrounds unless lifted to OKLCH L >= ~0.68?", "back": "Pure blue carries only ~0.072 luminance weight, sinking dark contrast below 2:1 without sky/cyan green-channel lift.", "hint": "Needs G+B lift cleanly.", "formula_or_smiles": "Dark UI Blue -> Lift OKLCH L"},
    {"id": "des-c11", "unit_id": "des2-contrast-wcag", "topic": "Halation Dark Mode", "difficulty": "medium", "card_type": "intuition", "front": "Why do polished dark UIs prefer off-white #e2e8f0 text over blinding #ffffff on pure #000000?", "back": "Astigmatic halation flares crisp extreme white lines fuzzily on pitch-black screens—softer off-white improves long-session comfort while keeping AAA!", "hint": "Astigmatic edge bloom.", "formula_or_smiles": "Soft slate + off-white > #000/#fff"},
    {"id": "des-c12", "unit_id": "des2-contrast-wcag", "topic": "Colorblind Safety", "difficulty": "easy", "card_type": "concept", "front": "Why is WCAG luminance contrast + secondary shape/icon labels required even when red and green look distinct to typical eyes?", "back": "~8% of men have red–green colorblindness (protan/deuteranomaly), collapsing equal-luminance red vs green into identical brown.", "hint": "Luminance + Icon > Hue alone.", "formula_or_smiles": "Never Rely on Hue Alone"},

    # Unit 3
    {"id": "des-c13", "unit_id": "des3-type-scale", "topic": "Modular Type Formula", "difficulty": "easy", "card_type": "formula", "front": "How do geometric typographic modular scales compute size at heading step k from base pixel size?", "back": "size(k) = base_px * ratio^k (e.g., 16px at Major Third 1.25x -> H1 step 5 reaches 48.8px = 3.05x).", "hint": "Exponential multiplier steps.", "formula_or_smiles": "Size = Base * r^k"},
    {"id": "des-c14", "unit_id": "des3-type-scale", "topic": "Bringhurst Ideal Measure", "difficulty": "easy", "card_type": "concept", "front": "What line length range (characters per line) optimizes reading speed and return-sweep accuracy?", "back": "45 to 75 characters per line (~60–66 ch ideal for single-column prose; 35–45 ch in multi-column sidebars).", "hint": "Goldilocks column width.", "formula_or_smiles": "45–75 ch Measure Target"},
    {"id": "des-c15", "unit_id": "des3-type-scale", "topic": "Wall-of-Text Leading Rule", "difficulty": "medium", "card_type": "intuition", "front": "If layout constraints force wider ~85–100 ch lines, how must line-height leading change to prevent readers losing lines?", "back": "Increase line-height (toward 1.6–1.75x) so wide return sweeps can track vertically back cleanly to the next line start!", "hint": "Wider measure demands taller leading.", "formula_or_smiles": "Wider ch -> Taller Line-Height"},
    {"id": "des-c16", "unit_id": "des3-type-scale", "topic": "Minor Second Flat Trap", "difficulty": "easy", "card_type": "intuition", "front": "Why does using tiny 1.067x scale steps fail web articles even if typography looks 'neat' up close?", "back": "H1 shrinks cleanly down to 1.38x body height (<1.8x floor), destroying effortless visual landmark hierarchy when skimming!", "hint": "Need >=2x H1/Body separation.", "formula_or_smiles": "1.067^5 = 1.38x Too Flat"},
    {"id": "des-c17", "unit_id": "des3-type-scale", "topic": "Display Tight Leading", "difficulty": "medium", "card_type": "concept", "front": "Why do giant 48–72px hero headlines use TIGHTER line-height (~1.05–1.15) than 16px body prose (~1.55)?", "back": "At large pixel sizes, proportional 1.55x gaps create cavernous empty trenches disconnecting multi-line headlines visually.", "hint": "Large display type tightens leading.", "formula_or_smiles": "Body ~1.55 | Hero ~1.10"},
    {"id": "des-c18", "unit_id": "des3-type-scale", "topic": "Tabular vs Proportional Figs", "difficulty": "medium", "card_type": "concept", "front": "Which OpenType numeral setting stops financial tables and live timers from jittering sideways smoothly every second?", "back": "font-variant-numeric: tabular-nums locks digits 0–9 into equal horizontal advance boxes!", "hint": "Fixed-width number columns.", "formula_or_smiles": "tabular-nums stops digit jitter"},

    # Unit 4
    {"id": "des-c19", "unit_id": "des4-optical-grid", "topic": "Typographic Overshoot", "difficulty": "easy", "card_type": "formula", "front": "How much and why do circular letters ('O', 'C') extend past flat cap-height and baseline rulers ('H', 'E')?", "back": "~1.5% to 2% optical overshoot—because curves touch rulers at single zero-area tangent points, shrinking perceived height without lift!", "hint": "Round glyphs look tiny without ~2% lift.", "formula_or_smiles": "Round Overshoot ≈ +2% Height"},
    {"id": "des-c20", "unit_id": "des4-optical-grid", "topic": "Optical Centering Triangle", "difficulty": "easy", "card_type": "intuition", "front": "Which direction must a right-pointing Play triangle be nudged away from mathematical bounding-box center inside a circle button?", "back": "Nudge ~5–8% RIGHT so the triangle's left-heavy centroid of visual mass sits optically centered inside the circle!", "hint": "Balance heavy vertical left edge.", "formula_or_smiles": "Play Triangle -> Nudge Right"},
    {"id": "des-c21", "unit_id": "des4-optical-grid", "topic": "Kerning vs Tracking", "difficulty": "easy", "card_type": "concept", "front": "Distinguish optical Kerning cleanly from uniform letter-spacing Tracking.", "back": "Kerning tunes specific collision/gap pairs (AV, To, WA); Tracking shifts uniform inter-letter air globally across entire words or headlines.", "hint": "Pairwise tuck vs uniform air.", "formula_or_smiles": "Kern = Pairs | Track = Global"},
    {"id": "des-c22", "unit_id": "des4-optical-grid", "topic": "8px Baseline Rhythm", "difficulty": "medium", "card_type": "concept", "front": "Why do UI design systems snap padding and computed line-heights onto an 8px grid (with 4px sub-steps)?", "back": "Powers of 2 (4/8/16/24/32) divide crisp 1x/2x/3x screens cleanly with zero blurry half-pixels while keeping multi-column rows level!", "hint": "Crisp integer scaling & horizontal calm.", "formula_or_smiles": "Snap Line Boxes to k * 8px"},
    {"id": "des-c23", "unit_id": "des4-optical-grid", "topic": "Horizontal Stroke Weight", "difficulty": "hard", "card_type": "concept", "front": "Why do type designers draw horizontal crossbars in '+' and 'H' slightly thinner than identical-pixel vertical stems?", "back": "Human vision overestimates horizontal breadth relative to vertical height (horizontal-vertical illusion)—requiring ~8–10% thinner horizontals!", "hint": "Equal math strokes look thick sideways.", "formula_or_smiles": "Horizontal Stroke < Vertical Stem"},
    {"id": "des-c24", "unit_id": "des4-optical-grid", "topic": "Concentric Corner Radii", "difficulty": "easy", "card_type": "formula", "front": "When nesting a button inside a padded outer card, compute the matching concentric corner radius.", "back": "R_outer = R_inner + padding (or R_inner = R_outer - padding) so corner curvature arcs stay parallel evenly!", "hint": "Parallel corner shells.", "formula_or_smiles": "R_outer = R_inner + Padding"},

    # Unit 5
    {"id": "des-c25", "unit_id": "des5-gestalt-hierarchy", "topic": "Proximity Ratio Rule", "difficulty": "easy", "card_type": "formula", "front": "For items to form unmistakable visual groups without border lines, how should outer cluster gap compare to inner item gap?", "back": "Outer gap >= 2x inner gap (e.g., 10px inside vs 40px between clusters yields 4.0x immediate Gestalt fusion!).", "hint": "Spacing beats extra lines.", "formula_or_smiles": "Outer Margin >= 2x Inner Gap"},
    {"id": "des-c26", "unit_id": "des5-gestalt-hierarchy", "topic": "Law of Common Region", "difficulty": "easy", "card_type": "concept", "front": "Which Gestalt law cleanly overrides even tight/ambiguous item spacing inside compact dashboards?", "back": "Law of Common Region: enclosing related elements inside a subtle background card or border binds them immediately.", "hint": "Enclosure beats proximity when dense.", "formula_or_smiles": "Common Box > Tight Gap Ties"},
    {"id": "des-c27", "unit_id": "des5-gestalt-hierarchy", "topic": "Pre-Attentive Pop-Out", "difficulty": "medium", "card_type": "intuition", "front": "Why does painting 67% of tiles bright accent pink turn fast <250ms visual scan back into slow manual reading?", "back": "Pop-out relies on stark feature scarcity (<20%); overloading accents destroys Von Restorff uniqueness cleanly!", "hint": "Highlight <=20% so targets shine.", "formula_or_smiles": "Accent <=20% -> Fast Scan"},
    {"id": "des-c28", "unit_id": "des5-gestalt-hierarchy", "topic": "Law of Prägnanz", "difficulty": "medium", "card_type": "concept", "front": "State Gestalt's overarching Law of Prägnanz (Simplicity) in layout engineering.", "back": "Our visual brain resolves complex shapes into the simplest, lowest-cognitive-load symmetric interpretation possible first.", "hint": "Simplest whole wins immediately.", "formula_or_smiles": "Lowest Cognitive Compression"},
    {"id": "des-c29", "unit_id": "des5-gestalt-hierarchy", "topic": "Figure-Ground Separation", "difficulty": "easy", "card_type": "concept", "front": "How do frosted modals, drop shadows & surface elevation steps serve Figure-Ground perception?", "back": "Separate foreground active layer cleanly from inactive background canvas so focus never blurs mid-task.", "hint": "Depth isolates active control.", "formula_or_smiles": "Surface Contrast = Figure-Ground"},
    {"id": "des-c30", "unit_id": "des5-gestalt-hierarchy", "topic": "Squint Test Audit", "difficulty": "easy", "card_type": "intuition", "front": "What does squinting at a screen until fine words blur reveal immediately about Visual Hierarchy?", "back": "Strips away semantics cleanly—showing whether 1st/2nd/3rd reading priorities and Gestalt groupings still work visually!", "hint": "Tests hierarchy without reading.", "formula_or_smiles": "Blur Text -> Audit Priority"},

    # Unit 6
    {"id": "des-c31", "unit_id": "des6-camera-optics", "topic": "Circle of Confusion", "difficulty": "medium", "card_type": "formula", "front": "Define Circle of Confusion (CoC ~ 0.030 mm Full-Frame) and how sensor crop affects it.", "back": "Largest unfocused point blur disc appearing sharp at normal viewing size; CoC_crop = 0.030 mm / crop_factor!", "hint": "Smaller sensors magnify more -> tighter CoC.", "formula_or_smiles": "CoC = 0.030 mm / Crop"},
    {"id": "des-c32", "unit_id": "des6-camera-optics", "topic": "Hyperfocal Distance H", "difficulty": "medium", "card_type": "formula", "front": "Write the Hyperfocal Distance H formula and explain what happens when focusing at H.", "back": "H = f^2 / (N * CoC) + f — focusing at H holds everything from H/2 cleanly through infinity acceptably sharp!", "hint": "Sweeps sharp far edge to infinity.", "formula_or_smiles": "H = f^2/(N*CoC)+f -> DoF [H/2, inf]"},
    {"id": "des-c33", "unit_id": "des6-camera-optics", "topic": "Entrance Pupil & Bokeh", "difficulty": "medium", "card_type": "formula", "front": "Why does an 85mm f/1.4 crush distant backgrounds far creamier than a 24mm f/1.4 at identical subject distance?", "back": "Blur disc width scales linearly with entrance pupil f/N AND quadratic focal magnification—85/1.4 (60.7 mm) dwarfs 24/1.4 (17.1 mm)!", "hint": "Physical pupil f/N dictates blur cones.", "formula_or_smiles": "Pupil = f / N | Blur ~ f^2 / N"},
    {"id": "des-c34", "unit_id": "des6-camera-optics", "topic": "1/3–2/3 vs Symmetric DoF", "difficulty": "hard", "card_type": "intuition", "front": "Is acceptable Depth of Field ALWAYS 1/3 in front of your focus plane and 2/3 behind it?", "back": "No! Near close-up macro distances split nearly 50/50 symmetric, while approaching Hyperfocal Distance H stretches rear focus toward infinity!", "hint": "Depends cleanly on ratio s / H.", "formula_or_smiles": "s<<H -> 50/50 | s->H -> Inf Back"},
    {"id": "des-c35", "unit_id": "des6-camera-optics", "topic": "Telephoto Perspective Myth", "difficulty": "easy", "card_type": "intuition", "front": "Does zooming from 24mm to 200mm inherently warp facial features optically, or does camera POSITION drive perspective compression?", "back": "Standpoint distance ALONE sets relative object perspective compression; telephotos let you step farther back while filling the frame!", "hint": "Distance sets perspective; lens crops/magnifies.", "formula_or_smiles": "Perspective = Distance Only"},
    {"id": "des-c36", "unit_id": "des6-camera-optics", "topic": "Diffraction vs f/22 Limit", "difficulty": "medium", "card_type": "concept", "front": "Why don't landscape photographers stop down all the way to f/22 or f/32 constantly for infinite sharpness?", "back": "Narrow pinhole apertures widen Airy wave diffraction discs globally across the entire sensor—softening micro-contrast past ~f/11–f/16!", "hint": "Wave diffraction fights pinhole blur.", "formula_or_smiles": "Sweet Spot f/8–f/11 vs Diffraction"},
]


def get_full_design_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "design",
        "title": "Visual Design, Typography & Color Science",
        "subtitle": "OKLCH vs. HSL Perceptual Luminance & WCAG Contrast, Modular Typographic Grids, Gestalt Grouping & Thin-Lens Camera Optics",
        "units": DESIGN_UNITS,
        "labs": DESIGN_LABS,
        "color_presets": COLOR_PRESETS,
        "type_presets": TYPE_PRESETS,
        "gestalt_presets": GESTALT_PRESETS,
        "optics_presets": OPTICS_PRESETS,
        "quiz_questions": DESIGN_QUIZ_QUESTIONS,
        "rubric_challenges": DESIGN_RUBRIC_CHALLENGES,
        "landmarks": DESIGN_LANDMARKS,
        "library": DESIGN_LIBRARY,
        "glossary": DESIGN_GLOSSARY,
        "related_videos": DESIGN_RELATED_VIDEOS,
        "srs_cards": DESIGN_SRS_CARDS,
    }
