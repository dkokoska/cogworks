import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CulinaryLabAction } from "../../core/types";

export const CULINARY_CODEX_CHAPTERS: CodexChapter<CulinaryLabAction>[] = [
  {
    id: "cu-ch-1",
    unitId: "cu-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Pan Heat Transfer, Moisture & the 100°C Steam Wall",
    subtitle: "Thermal Mass, Conduction & Why Crowding Steams Food Gray",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Boiling water steals enormous energy to escape as steam—holding food surfaces stuck at 100°C no matter how high you crank the burner.",
    keyTakeaway:
      "Water holds high specific heat (4.18 J/g°C) and an even taller latent heat of vaporization (2,260 J/g). Until surface wetness evaporates away, pan contact stalls at 100°C and cannot trigger savory Maillard crust chemistry (~140°C+).",
    labId: "cu-lab-4",
    labTitle: "Lab 4: Thermal Mass & Preheating",
    featuredDemoId: "culinary-maillard",
    featuredDemoLabel: "Break the Steam Stall Live",
    sections: [
      {
        id: "cu1-steam",
        heading: "1. Why Patting Food Dry Multiplies Sear Speed",
        body: "Vaporizing 1 gram of water takes **5.4× more energy** (2,260 J/g) than warming that water from 0°C ice-melt to a 100°C boil (418 J/g)! Crowding cold wet chicken into a lightweight skillet drops pan temperature sharply and traps a boiling puddle that turns food pale gray.\n\n**Worked Sear Energy Math:** A steak holding `4 g` excess surface moisture consumes `4 × 2,260 = 9,040 J` just boiling that water away at `100°C` before the crust can climb past `140°C`—delaying browning cleanly by `30–60` precious seconds while cooking the gray band deeper!",
        callout: {
          kind: "analogy",
          title: "Sweating Evaporative Brake",
          body: "Just like sweat cools runners at constant temperature, pan moisture pins steak surface temperature at `100°C` until completely evaporated.",
        },
        links: [
          {
            label: "Launch 2D Steak & Pan Heat Simulator",
            description: "Compare damp vs pat-dried searing, flip cadence & carryover rest live.",
            kind: "sandbox",
            action: { tab: "steak-lab" },
          },
          {
            label: "Watch Animated Show Me: Sear & Emulsions",
            description: "Compare wet steam stall vs dry alkaline Maillard crust live.",
            kind: "demo",
            demoId: "culinary-maillard",
          },
          {
            label: "Test Wet Steak (75% Moisture) in Heat Lab",
            description: "See Maillard score collapse near 100°C steam lock.",
            kind: "sandbox",
            action: { tab: "heat-lab", maillardPreset: { temp_c: 175, moisture_pct: 75, ph: 6.2, minutes: 4 } },
          },
        ],
      },
      {
        id: "cu1-thermal-mass",
        heading: "2. Thermal Mass vs Thermal Conductivity",
        body: "Picking pans balances **how fast heat moves** (conductivity) against **how much heat stays banked inside the metal** (thermal mass) when cold steak lands:\n\n| Skillet Material | Conductivity | Heat Bank (Mass) | Best Kitchen Job |\n| :--- | :---: | :---: | :--- |\n| **Cast Iron** | Moderate | Very High | Thick ribeyes, smashburgers, blistering sear |\n| **Stainless Clad (Al Core)** | High | Medium-High | Pan sauces, fond deglazing, everyday sautéing |\n| Nonstick Aluminum | Very High | Low | Delicate eggs, flaky white fish |",
      },
      {
        id: "cu1-traps",
        heading: "3. Three Habits That Defeat the Steam Wall",
        body: "- **Rest proteins uncovered on a rack:** Overnight fridge air dries surfaces far deeper than paper towels alone.\n- **Leave open pan gaps:** Steam must escape upward—crowding past 60% pan coverage recycles fog straight back onto neighboring pieces.\n- **Use high-smoke-point oil cleanly:** Oil fills microscopic metal craters so contact conduction hits 100% of crust surface instead of scorching isolated high ridges.",
        callout: {
          kind: "myth",
          title: "Myth: Flipping Once Always Makes Better Crust",
          body: "Flipping steaks every 30–45 seconds warms surfaces evenly while preventing one side from scorching gray edges before center hits target temp.",
        },
      },
    ],
  },
  {
    id: "cu-ch-2",
    unitId: "cu-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Maillard Browning vs. Caramelization",
    subtitle: "Amino Sugars, Roasting Aromas & Baking Soda Speed Boosts",
    accent: "#ea580c",
    readMinutes: 6,
    hook: "Pure sugar melts into bittersweet caramel all by itself—but combine trace amino acids with sugars above 140°C and you unlock nutty savory steak, toast, and coffee aromatics.",
    keyTakeaway:
      "The Maillard reaction links amino groups (−NH₂) with reducing sugars around 140–170°C to craft pyrazines, furans, and savory roasted flavor. Nudging pH mildly alkaline strips protons off amines so browning runs noticeably faster.",
    labId: "cu-lab-1",
    labTitle: "Lab 1: Mastering the Maillard Sear",
    featuredDemoId: "culinary-maillard",
    featuredDemoLabel: "Tune Heat, Moisture & pH",
    sections: [
      {
        id: "cu2-alkali",
        heading: "1. Why Pretzels Dip in Lye & Onions Brown Faster With Baking Soda",
        body: "In acidic pans ($\\text{pH} < 5$), amino groups pick up an extra proton ($-NH_3^+$) and lose their reactive nucleophilic lone pair. A tiny pinch of baking soda shifts amines back into free $-NH_2$, igniting deep mahogany **pyrazines** and roasted depth minutes sooner.",
        callout: {
          kind: "analogy",
          title: "Unlocking the Amino Nucleophile",
          body: "Acid locks amine nitrogen behind a spare proton cap; a whisper of alkali hands the nitrogen back its key to grab sugar carbonyls cleanly.",
        },
        links: [
          {
            label: "Test Alkaline Crust Boost (pH 8.5)",
            description: "Watch Maillard pyrazines spike even at 155°C.",
            kind: "sandbox",
            action: { tab: "heat-lab", maillardPreset: { temp_c: 155, moisture_pct: 20, ph: 8.5, minutes: 4 } },
          },
        ],
      },
      {
        id: "cu2-compare",
        heading: "2. Maillard Reaction vs Pure Sugar Caramelization",
        body: "| Browning Pathway | Key Reactants | Threshold Temp | Flavor & Aroma Family |\n| :--- | :--- | :---: | :--- |\n| **Maillard** | Amino acids (`-NH2`) + Reducing sugars | **~140–165°C** | Savory crust, coffee roast, nutty toast |\n| **Caramelization** | Pure sugars (`sucrose/glucose`) alone | **~160–180°C** | Toffee, butterscotch, bittersweet amber |",
      },
      {
        id: "cu2-traps",
        heading: "3. Avoiding Bitter Scorch & Soapy Soda Aftertaste",
        body: "- **Keep baking soda tiny (`~1/4 tsp` per 2 lbs onions):** Excess alkali turns food mushy and faintly soapy.\n- **Stop below 185–200°C pyrolysis:** Beyond ~190°C, flavorful crust fragments carbonize into bitter acrid char rather than sweet savory complexity.\n- **Deglaze brown fond cleanly:** Water, wine, or stock dissolves stuck browned polymers off steel straight into silky pan sauces.",
        links: [
          {
            label: "Open Kitchen Temperature Atlas",
            description: "Compare 140°C Maillard vs 170°C pure sugar caramelization.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "temps" },
          },
        ],
      },
    ],
  },
  {
    id: "cu-ch-3",
    unitId: "cu-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Emulsions & Colloids: Mayo, Vinaigrette & Pan Sauces",
    subtitle: "Tadpole Lecithin Bridges & Rescuing Broken Sauces",
    accent: "#eab308",
    readMinutes: 6,
    hook: "Blend pure liquid oil with acidic vinegar and a touch of egg yolk—and two thin liquids stiffen magically into thick, scoopable mayonnaise.",
    keyTakeaway:
      "Vigorous whisking shears oil into millions of microscopic droplets coated by amphiphilic emulsifiers like egg-yolk lecithin and mustard mucilage. Crowded stabilized micro-droplets jam against each other, turning runny oil glossy and creamy.",
    labId: "cu-lab-2",
    labTitle: "Lab 2: Creamy Emulsions & Rescue",
    sections: [
      {
        id: "cu3-bridges",
        heading: "1. Amphiphilic Lecithin Bridges Between Oil & Water",
        body: "Oil and water hate mixing—until **lecithin** (egg yolk) or starch/casein slips in. Each emulsifier molecule works like a tiny double-sided bridge: its **hydrophilic** polar head hugs water while its greasy **lipophilic** tails embed deep inside oil droplets, stopping droplets from snapping back into puddles.",
        callout: {
          kind: "analogy",
          title: "Crowded Traffic Jam Viscosity",
          body: "Why does `75%` liquid oil + liquid vinegar turn thick as frosting? Millions of coated micro-droplets pack so tightly they cannot slide past one another freely!",
        },
      },
      {
        id: "cu3-rescue",
        heading: "2. Rescuing Broken Hollandaise or Mayo in 30 Seconds",
        body: "Never dump *more* oil or butter straight into a broken oily puddle—the continuous water matrix collapsed! Instead, place **1 teaspoon warm water or lemon juice** into a fresh bowl, then dribble your broken sauce in slowly while whisking vigorously so clean water-caged droplets re-form cleanly.\n\n| Sauce Example | Continuous Phase | Key Natural Emulsifier |\n| :--- | :---: | :--- |\n| Mayonnaise / Hollandaise | Water / Lemon | Egg-yolk **lecithin** + yolk proteins |\n| Classic Vinaigrette | Water / Vinegar | Mustard seed mucilage + herbs |\n| Cacio e Pepe / Pan Sauce | Pasta water | Gelatinized **starch** + cheese casein |",
      },
      {
        id: "cu3-traps",
        heading: "3. Three Reasons Sauces Break — And Prevention Rules",
        body: "- **Dumping oil too fast at start:** Without tiny initial droplets established, oil pools outmuscle scarce water pockets.\n- **Overheating past ~70°C:** Scramble yolk proteins and their protective cages rupture cleanly—keep butter sauces gently warm, never simmering!\n- **Zero free water:** Always keep a splash of pasta water or warm broth handy if sauces turn oily/tight.",
        links: [
          {
            label: "Compare Silky vs. Broken Micro-Droplets",
            description: "Dial Emulsifier Level & Whisk Shear in real time.",
            kind: "sandbox",
            action: { tab: "heat-lab", emulsionPreset: { oil_pct: 70, emulsifier_level: 70, shear_energy: 80 } },
          },
          {
            label: "Open Guided Lab 2",
            description: "Step through broken-phase collapse and lecithin stabilization.",
            kind: "lab",
            action: { tab: "labs", labId: "cu-lab-2" },
          },
        ],
      },
    ],
  },
  {
    id: "cu-ch-4",
    unitId: "cu-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Protein Coagulation, Tenderizing & Collagen Gelatin",
    subtitle: "Why Medium-Rare Steaks Stay Juicy While Chuck Roasts Need Braising",
    accent: "#ef4444",
    readMinutes: 6,
    hook: "Pull a steak past 65°C and it turns squeaky dry—yet keep tough beef chuck gently simmering at 85°C for three hours and it melts effortlessly with a spoon.",
    keyTakeaway:
      "Lean tender cuts hold minimal connective collagen, so stopping near 54–57°C sets silky myosin before actin contracts and squeezes juice out at 65°C+. Collagen-rich cuts need patient moist 80–90°C heat to unwind tough triple-helices into rich gelatin.",
    labId: "cu-lab-5",
    labTitle: "Lab 5: Meat Texture Thresholds",
    sections: [
      {
        id: "cu4-cuts",
        heading: "1. Tender Muscle Fibers vs Tough Collagen Braids",
        body: "Two proteins govern cooked meat mouthfeel: **Myosin/Actin** muscle contractile bundles (tender ribeye, tenderloin, chicken breast) versus braided **Collagen** sinew inside hard-working muscles like chuck roast, brisket, and pork shoulder.",
        callout: {
          kind: "analogy",
          title: "Squeezed Sponge vs Melted Candle Wax",
          body: "Overcooking **actin** acts like wringing a wet sponge bone dry; braising **collagen** melts tough waxy ropes straight into lush gelatin gravy!",
        },
      },
      {
        id: "cu4-temps",
        heading: "2. Precision Texture Temperature Ladder",
        body: "| Internal Temp (°C / °F) | What Unwinds or Sets | Resulting Texture |\n| :---: | :--- | :--- |\n| `50–55°C` (`122–131°F`) | **Myosin** gently sets | Silky, plush medium-rare ribeye |\n| `63–66°C` (`145–150°F`) | **Egg white (ovalbumin)** & **Actin** squeeze | Firm set whites; steaks lose moisture fast |\n| `70–72°C` (`158–162°F`) | Egg yolk sets firmly | Custardy vs crumbly yolks |\n| `82–92°C` (`180–198°F`, moist slow) | **Collagen** unwinds into **Gelatin** | Shred-tender brisket & velvety braises |",
      },
      {
        id: "cu4-traps",
        heading: "3. Carryover Heat & Resting Physics",
        body: "- **Carryover climb (`+3 to +6°C`):** Thick roasts keep cooking inside after leaving the oven as hot crust heat diffuses inward—pull early!\n- **Rest 5–10 minutes:** As cooled muscle fibers slightly relax, internal viscosity thickens juices cleanly instead of flooding the cutting board.\n\n**Worked Target Rule:** Want an exact `56°C` (`133°F`) medium-rare edge-to-edge finish? Pull the steak off hot iron around `51–52°C`, rest on a breathable wire rack (not sealed foil, which steams crisp crust soggy!), and flip every `30s` during the sear.",
        links: [
          {
            label: "Test Flip Cadence & Carryover Rest in Steak Sim",
            description: "Watch core heat curves & crust formation in real time.",
            kind: "sandbox",
            action: { tab: "steak-lab" },
          },
          {
            label: "Inspect Temperature Thresholds in Atlas",
            description: "See exact 55°C, 65°C, and 85°C texture inflection points.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "temps" },
          },
          {
            label: "Drill Meat & Protein Flashcards",
            description: "Lock egg yolk vs white coagulation & gelatin physics into SRS.",
            kind: "refresh",
            action: { tab: "drills", unitId: "cu-u4" },
          },
        ],
      },
    ],
  },
  {
    id: "cu-ch-5",
    unitId: "cu-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Flavor Molecules, Nerve Receptors & Oil Blooming",
    subtitle: "Why Chili Burns, Mint Chills & Whole Milk Cools Spice",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Chili peppers contain zero physical heat and mint leaves contain zero ice—yet both hijack the exact ion channels on your tongue wired to boiling water and winter wind.",
    keyTakeaway:
      "Capsaicin triggers TRPV1 heat-pain channels while Menthol triggers TRPM8 cold channels. Because spicy and floral aromatics carry greasy nonpolar chains (high cLogP), chefs bloom spices in warm oil/ghee—and milk fat + casein wash chili burn away far better than cold water.",
    labId: "cu-lab-3",
    labTitle: "Lab 3: Chili vs. Mint Chemistry",
    featuredDemoId: "culinary-flavor",
    featuredDemoLabel: "Inspect Capsaicin vs Menthol",
    sections: [
      {
        id: "cu5-cap",
        heading: "1. Capsaicin vs. Vanillin: One Greasy Tail Flips Dessert Into Fire",
        body: "Look closely at fiery **Capsaicin** and soothing **Vanillin** side-by-side: both share the *exact same aromatic guaiacol head*! Attaching a greasy nonpolar carbon tail boosts `cLogP` sharply and flips pastry sweetness straight into scorching `TRPV1` nerve activation.",
        callout: {
          kind: "analogy",
          title: "Molecular Keycaps on Pain & Cold Sensors",
          body: "Your brain never measures pepper temperature—**Capsaicin** fits `TRPV1` (wired to 43°C+ burn) while **Menthol** opens `TRPM8` (wired to crisp alpine chill).",
        },
        links: [
          {
            label: "Watch Animated Show Me: Flavor Chemistry",
            description: "Compare Vanillin, Capsaicin, and Menthol live via RDKit 2D.",
            kind: "demo",
            demoId: "culinary-flavor",
          },
          {
            label: "Inspect Capsaicin (cLogP ~3.8) Live",
            description: "Check fat solubility, volatility, and flavor pairings.",
            kind: "sandbox",
            action: { tab: "flavor-lab", smiles: "COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O" },
          },
        ],
      },
      {
        id: "cu5-bloom",
        heading: "2. Why Chefs Bloom Whole Spices in Warm Oil (Tadka)",
        body: "| Aromatic Compound | Dominant Polarity | Best Carrier Solvent | Kitchen Rescue / Boost |\n| :--- | :---: | :--- | :--- |\n| **Capsaicin** (Chili) | Hydrophobic (`cLogP ~3.8`) | Oil / Whole milk casein | Whole yogurt or lassi beats ice water! |\n| **Eugenol / Cumin / Garlic** | Fat-soluble terpenes | Warm butter / ghee (`~110°C`) | Gently bloom 30–60s; never burn black |\n| **Salt / Acetic Acid** | Water-soluble ions | Stock, vinegar, lemon | Brightens flat stews immediately at end |",
      },
      {
        id: "cu5-traps",
        heading: "3. Volatility & Timing: Delicate Top Notes vs Deep Base Notes",
        body: "- **Don't boil fresh herbs for 2 hours:** Tiny volatile terpenes inside basil, cilantro, and lemon zest flash off quickly with steam—stir delicate aromatics in off-heat cleanly.\n- **Ice water spreads spice around:** Polar water refuses to dissolve greasy capsaicin (`like-dissolves-like`); dairy fat & casein proteins lift it straight off TRPV1 receptors.",
        links: [
          {
            label: "Contrast Sweet Volatile Vanillin",
            description: "See lower MW & polar head turn into rapid pastry aroma.",
            kind: "sandbox",
            action: { tab: "flavor-lab", smiles: "COc1cc(C=O)ccc1O" },
          },
        ],
      },
    ],
  },
  {
    id: "cu-ch-6",
    unitId: "cu-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Salting, Brining & Acid/Fermentation Preservation",
    subtitle: "Osmosis, Myosin Uncoiling & Safe Lacto-Pickling",
    accent: "#0ea5e9",
    readMinutes: 6,
    hook: "Rub salt onto raw meat 45 minutes before roasting and puddles appear first—then magically vanish back inside to lock moisture deeper than brining in water.",
    keyTakeaway:
      "Early dry-brining pulls tiny moisture outward by osmosis, dissolves into strong salt brine, and gently loosens muscle fibers so meat reabsorbs and retains seasoned juices during roasting. Similarly, 2% salt-by-weight lets beneficial Lactobacillus acidify veggies safely below pH 4.6.",
    labId: "cu-lab-6",
    labTitle: "Lab 6: Dry-Brining & Fermentation",
    sections: [
      {
        id: "cu6-brining",
        heading: "1. Osmosis Clock: Why You Salt Either Immediately or 45+ Min Early",
        body: "Minutes `1–20` after salting, **osmosis** pulls moisture puddles onto meat surfaces—right into the steam wall trap! Wait cleanly past `~45 minutes` (or overnight) and concentrated brine diffuses back inside, gently unfolding muscle proteins so meat holds extra water cleanly even above 60°C.",
        callout: {
          kind: "rule",
          title: "The 45-Minute No-Man's-Land",
          body: "Salt either right as food hits blazing cast-iron OR at least 45 minutes beforehand—never 12 minutes before searing!",
        },
      },
      {
        id: "cu6-umami",
        heading: "2. Umami Synergy & Safe 2% Lacto-Fermentation",
        body: "Pairing free **glutamate** (ripe tomatoes, aged cheese, miso) with nucleotide **IMP/GMP** (anchovies, dried shiitake, seared beef) triggers **exponential 8x umami amplification** on `T1R1/T1R3` receptors.\n\n| Preservation Lever | Target Ratio / Threshold | Biological Effect |\n| :--- | :---: | :--- |\n| **Lacto-Pickling Salt** | `2%–3%` total weight | Suppresses spoilage; favors `Lactobacillus` |\n| **Safe Acid Floor** | `pH <= 4.6` | Blocks *Clostridium botulinum* cleanly |\n| **Dry-Brine Chicken/Steak** | `~0.8%–1.0%` salt by weight | Seasons core + loosens myosin water binding |",
      },
      {
        id: "cu6-traps",
        heading: "3. Finishing With Acid & Salting Strategy Traps",
        body: "- **Salting exclusively at the end:** Leaves meat cores bland while oversalting crust—layer moderate salt early and calibrate final brightness at plating.\n- **Bright acid fixes \"still needs something\" soups:** If a rich stew tastes heavy rather than under-seasoned, a squeeze of lemon or splash of sherry vinegar wakes up top aromas without making broth salty.",
        links: [
          {
            label: "Browse Synergistic Flavor Pairings Atlas",
            description: "Explore umami amplification and chili-dairy rescue tricks.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "pairings" },
          },
          {
            label: "Finish Kitchen Flashcards",
            description: "Lock salt percentages, umami, and fermentation pH into memory.",
            kind: "refresh",
            action: { tab: "drills", unitId: "cu-u6" },
          },
        ],
      },
    ],
  },
];
