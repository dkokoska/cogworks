import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { LinalgLabAction } from "../../core/types";

export const LINALG_CODEX_CHAPTERS: CodexChapter<LinalgLabAction>[] = [
  {
    id: "la-ch-1",
    unitId: "la1-vectors",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Vectors, Basis Arrows & Linear Span",
    subtitle: "Reading Coordinates as Stretching Recipes on î and ĵ",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "Forget thinking of `(3, 2)` as a static dot in space—read it as a movement recipe: stretch `î` three times, stretch `ĵ` twice, and walk them head-to-tail.",
    keyTakeaway:
      "Any two non-collinear 2D vectors act as a custom basis spanning all of 2D space. The moment one vector collapses onto the line of the other, their combined Span flattens permanently onto a 1D line.",
    labId: "la-lab-1",
    labTitle: "Lab 1: Basis & Span",
    featuredDemoId: "linalg-matrix",
    featuredDemoLabel: "Drag Basis Arrows Live",
    sections: [
      {
        id: "la1-recipe",
        heading: "1. Coordinates Are Weights Scaling Basis Vectors",
        body: "Standard 2D coordinates `(x, y)` tell you how to combine unit basis arrows `î = (1, 0)` and `ĵ = (0, 1)`: `v = x·î + y·ĵ`.\n\nSwap `î` and `ĵ` for any two tilted arrows pointing in distinct directions, and their linear combinations **still** reach every point across the infinite 2D plane cleanly!",
        callout: {
          kind: "analogy",
          title: "Etch-A-Sketch Dial Upgrade",
          body: "Standard grid dials move purely Horizontal (`î`) and Vertical (`ĵ`). A slanted basis is an Etch-A-Sketch whose two knobs steer cleanly along diagonal streets instead—same whole city reached!",
        },
        links: [
          { label: "Drag î & ĵ Basis Vectors Live", description: "Pull basis handles on the warped grid canvas", kind: "sandbox", action: { tab: "matrix-lab" } },
          { label: "Open Guided Lab 1", description: "Test identity, shear, and collinear basis span", kind: "lab", action: { tab: "labs", labId: "la-lab-1" } },
        ],
      },
      {
        id: "la1-independence",
        heading: "2. Linear Independence vs Collinear Redundancy",
        body: "| Vector Pair `[u | v]` | Relationship | Span Reached | Rank |\n| :--- | :--- | :--- | :---: |\n| `(1, 0)` & `(0, 1)` | Perpendicular unit basis | Entire 2D plane | `2` |\n| `(1, 0)` & `(1, 1)` | Independent non-parallel | Entire 2D plane | `2` |\n| `(2, 1)` & `(4, 2)` | Collinear multiple (`v = 2u`) | 1D line only | `1` |\n| `(0, 0)` & `(0, 0)` | Both zero | Origin point only | `0` |",
      },
      {
        id: "la1-traps",
        heading: "3. Basis Hygiene in Graphics, Physics & ML",
        body: "- **Unit vectors carry pure direction:** Normalize `v̂ = v / ||v||` before measuring angles or aiming turrets.\n- **Watch tiny precision near parallel pairs:** Nearly collinear basis columns (`θ ≈ 0.1°`) produce huge inverted coordinates cleanly—an ill-conditioned basis!",
      },
    ],
  },
  {
    id: "la-ch-2",
    unitId: "la2-warps",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Matrices as Live Space Transformations",
    subtitle: "Reading Columns Directly to Picture Rotations, Shears & Reflections",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "A 2×2 matrix is not a spreadsheet of four arbitrary numbers—Column 1 literally shows where `î` lands, and Column 2 shows where `ĵ` lands.",
    keyTakeaway:
      "Every matrix `[[a, b], [c, d]]` keeps the origin `(0,0)` pinned fixed and maps straight parallel grid lines to straight parallel grid lines. Reading columns turns matrix multiplication into effortless visual animation.",
    labId: "la-lab-2",
    labTitle: "Lab 2: Stretch, Rotate & Reflect",
    featuredDemoId: "linalg-matrix",
    featuredDemoLabel: "Warp the 2D Grid Live",
    sections: [
      {
        id: "la2-columns",
        heading: "1. Read Down the Columns — Zero Memorization",
        body: "Multiplying `A = [[a, b], [c, d]]` against vector `(x, y)` computes `x·(a, c) + y·(b, d)`. Notice that `(a, c)` is where `(1, 0)` landed, and `(b, d)` is where `(0, 1)` landed!\n\n**Worked Example — 90° Counter-Clockwise Spin:** `(1, 0)` swings up to `(0, 1)` (Column 1), while `(0, 1)` swings left to `(-1, 0)` (Column 2) → matrix `[[0, -1], [1, 0]]`.",
        callout: {
          kind: "rule",
          title: "Columns Never Lie",
          body: "Want any custom 2D rotation, squash, or reflection? Simply draw where you want `(1,0)` and `(0,1)` to land and write those two coordinates side-by-side as columns!",
        },
        links: [
          { label: "Watch Rotate 45° & Hadamard Warps", description: "Test rotation, shear, and quantum gate presets live", kind: "sandbox", action: { tab: "matrix-lab" } },
          { label: "Browse Matrix Transform Cheatsheet", description: "Compare 6 canonical 2x2 warps in Atlas", kind: "atlas", action: { tab: "atlas", atlasSection: "transforms" } },
        ],
      },
      {
        id: "la2-order",
        heading: "2. Composition Order (`BA ≠ AB` Right-to-Left)",
        body: "Writing `B · A · v` applies **`A` first** (`v` meets its nearest matrix on the right!), then applies `B` afterward—exactly like nested functions `B(A(v))`.\n\nTry rotating 90° first and shearing second versus shearing first and rotating second: grid axes point completely differently because rotation and shear don't commute cleanly!",
      },
      {
        id: "la2-rules",
        heading: "3. What Linearity Prohibits",
        body: "- **No curving or origin sliding:** Translating `(x, y) -> (x + 5, y)` isn't purely 2×2 linear—game engines append an extra homogeneous `w = 1` row (`4×4` matrices) to fold translation cleanly into matrix products!",
      },
    ],
  },
  {
    id: "la-ch-3",
    unitId: "la3-det",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Determinants, Orientation & Singular Collapse",
    subtitle: "Why Area Scaling `ad - bc = 0` Destroys Matrix Invertibility",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "Draw a 1×1 square in `(î, ĵ)` space and run any matrix `A` on the grid: the warped parallelogram's new area is literally `|det(A)|`.",
    keyTakeaway:
      "`det(A) = ad - bc` measures signed area scaling. Negative determinants flip space like a mirror, while `det = 0` crushes the entire 2D plane flat onto a 1D line irreversibly.",
    labId: "la-lab-3",
    labTitle: "Lab 3: Determinants & Collapse",
    sections: [
      {
        id: "la3-area",
        heading: "1. Area Factor & Mirror Orientation Sign",
        body: "- **`det = +3.0`:** Every shape triples in area (`3×`), preserving counter-clockwise order from `î` to `ĵ`.\n- **`det = -1.0`:** Area stays `1×` (like Quantum Hadamard or mirror flip), yet `ĵ` swung across to the opposite side—flipping left/right chirality!\n- **`det = 0.0`:** Unit square squashed to zero width (`Rank <= 1`). Distinct inputs collide on identical points forever!",
        callout: {
          kind: "analogy",
          title: "Crushing a Cardboard Box Flat",
          body: "Stretching or spinning a box preserves volume so you can always un-stretch it back (`A⁻¹`). Stepping completely flat on the box (`det = 0`) erases depth permanently—no inverse exists!",
        },
        links: [
          { label: "Trigger det = 0 Collapse Live", description: "Align ĵ parallel to î and watch area vanish", kind: "sandbox", action: { tab: "matrix-lab" } },
          { label: "Open Guided Lab 3", description: "Flip orientation negative across zero cleanly", kind: "lab", action: { tab: "labs", labId: "la-lab-3" } },
        ],
      },
      {
        id: "la3-rank",
        heading: "2. Connecting Rank, Nullspace & Linear Solvers",
        body: "When solving `Ax = b`, full-rank (`det ≠ 0`) guarantees **one exact unique solution** `x = A⁻¹b`. Whenever `det = 0`, vectors along the Nullspace (`Av = 0`) vanish silently—either zero solutions exist or an infinite line of solutions fits!",
      },
    ],
  },
  {
    id: "la-ch-4",
    unitId: "la4-dot",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Dot Products, Projections & Cosine Alignment",
    subtitle: "The Single Scalar Formula Powering Stealth Cones & LLM Vector Search",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Why does the exact same arithmetic formula `aₓbₓ + aᵧbᵧ` calculate lamp brightness on a 3D wall, Unreal stealth vision, and RAG semantic retrieval?",
    keyTakeaway:
      "Two views mirror each other: Algebraically `a · b = aₓbₓ + aᵧbᵧ`; Geometrically `a · b = |a||b|cos(θ)`. Dividing by both lengths yields Cosine Similarity (`[-1, +1]`), stripping scale bias.",
    labId: "la-lab-4",
    labTitle: "Lab 4: Projections & Cosine",
    featuredDemoId: "linalg-dot",
    featuredDemoLabel: "Project & Align Vectors Live",
    sections: [
      {
        id: "la4-duality",
        heading: "1. Casting Shadows & Measuring Pure Angle Alignment",
        body: "**Worked Check:** Let `a = (3, 4)` (`|a| = 5`) and `b = (4, 0)` (`|b| = 4`). Dot product `a · b = 3(4) + 4(0) = 12`. Normalized Cosine Similarity is `12 / (5 × 4) = 0.60` (`θ ≈ 53.1°`), and orthogonal shadow projection lands cleanly at `(3, 0)`.",
        callout: {
          kind: "rule",
          title: "Normalize Before Testing Stealth FOV or Embeddings",
          body: "In UE5 stealth perception and vector search, divide by vector norms (`cos θ = (a·b)/(|a||b|)`) so long vectors don't overpower tight directional matches.",
        },
        links: [
          { label: "Play Dot, Stealth FOV & Embedding Toy", description: "Switch lenses between Geometry, Guard Cone & LLM Cosine", kind: "sandbox", action: { tab: "dot-lab" } },
          { label: "Open Guided Lab 4", description: "Test 90° zero-dot orthogonality live", kind: "lab", action: { tab: "labs", labId: "la-lab-4" } },
        ],
      },
      {
        id: "la4-crossworld",
        heading: "2. One Formula Across Three CogWorks Tracks",
        body: "| Domain | Vector `a` | Vector `b` | Meaning of `cos(θ) >= threshold` |\n| :--- | :--- | :--- | :--- |\n| **Game Dev (`gameeng`)** | Guard Forward axis | Unit vector to Player | Player sits inside FOV cone (`dot >= cos(halfFOV)`) |\n| **AI RAG (`agents` / `llm`)** | Query embedding | Document chunk vector | Close semantic topic similarity (`~0.8+`) |\n| **3D Lighting** | Surface Normal `N` | Direction to Sun `L` | Lambert diffuse brightness (`max(0, N·L)`) |",
      },
    ],
  },
  {
    id: "la-ch-5",
    unitId: "la5-eigen",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Eigenvectors, Eigenvalues & Invariant Axes",
    subtitle: "Special Directions That Only Stretch Cleanly Without Twisting",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Spin or shear a whole coordinate grid and nearly every arrow twists sideways—yet hidden rare eigenvectors remain stubbornly pointing along their exact own line.",
    keyTakeaway:
      "Eigenvectors obey `Av = λv`: a matrix acts on them like simple scalar multiplication `λ`! Reading `Trace = λ₁ + λ₂` and `det = λ₁λ₂` unlocks eigenvalues fast, powering stability, PageRank, and Quantum observables.",
    labId: "la-lab-5",
    labTitle: "Lab 5: Spot Eigenvector Rays",
    sections: [
      {
        id: "la5-invariant",
        heading: "1. Why Invariant Axes Turn Matrix Powers Into Scalar Math",
        body: "Suppose `A` has independent eigenvectors `v₁` (`λ₁ = 2`) and `v₂` (`λ₂ = 0.5`). Applying `A` ten times to `c₁v₁ + c₂v₂` gives `c₁(2¹⁰)v₁ + c₂(0.5¹⁰)v₂`: component 1 balloons 1,024× while component 2 vanishes cleanly to zero!\n\nThat's why eigenvalues govern **dynamical stability**, **Google PageRank stationary vectors (`λ = 1`)**, and **Quantum mechanics measured energy eigenstates (`Ĥψ = Eψ`)**.",
        links: [
          { label: "Reveal Invariant Eigenvector Rays Live", description: "Spot invariant lines inside Shear vs Rotate warps", kind: "sandbox", action: { tab: "matrix-lab" } },
          { label: "Inspect Eigen Shortcuts in Atlas", description: "Review Trace, Determinant & Markov steady states", kind: "atlas", action: { tab: "atlas", atlasSection: "eigen" } },
        ],
      },
      {
        id: "la5-complex",
        heading: "2. No Real Axes? Complex Rotation Eigenvalues Appear",
        body: "Pure 2D rotations (`θ = 45°`) have `det = +1` and `Trace = 2 cos(45°) = 1.414`, giving negative discriminant `Tr² - 4det < 0`. No real 2D arrow avoids spinning, so eigenvalues move into complex conjugate pairs `e^(±iθ)` cleanly!",
      },
    ],
  },
  {
    id: "la-ch-6",
    unitId: "la6-svd",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "PCA, Orthonormal Bases & SVD Decomposition",
    subtitle: "Rotate → Stretch → Rotate: How Data Compression & LoRA Work",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "How do you compress a noisy 1,000-column dataset or shrink an LLM fine-tune from 70B parameters down to 20MB without breaking its brains?",
    keyTakeaway:
      "Every matrix factors via Singular Value Decomposition `A = UΣVᵀ` into pure perpendicular rotation (`Vᵀ`), perpendicular stretching (`Σ`), and final rotation (`U`). PCA keeps top principal directions `PC1..PCk` capturing maximum variance cleanly.",
    labId: "la-lab-6",
    labTitle: "Lab 6: Fit PCA & SVD Clouds",
    featuredDemoId: "linalg-svd",
    featuredDemoLabel: "Compress Point Clouds via PCA",
    sections: [
      {
        id: "la6-pca",
        heading: "1. Finding Principal Spread With Perpendicular Axes",
        body: "Center a scattered point cloud at its mean `(x̄, ȳ)`, compute its symmetric Covariance matrix `Cov`, and extract its orthogonal eigenvectors **PC1** (strongest stretch `σ₁`) and **PC2** (`σ₂`). Dropping PC2 collapses 2D points onto PC1—losing almost nothing whenever data lies near a crisp diagonal trend!",
        callout: {
          kind: "analogy",
          title: "Photographing a Fish From the Broadest Angle",
          body: "Snap a thin fish strictly head-on and it looks like a tiny confusing dot. Rotate the camera orthogonal to its widest span (`PC1`) and 95% of its silhouette stays crystal clear in 1D/2D!",
        },
        links: [
          { label: "Paint & Compress Point Clouds (PCA/SVD)", description: "Click points live & toggle Rank-1 compression lines", kind: "sandbox", action: { tab: "svd-lab" } },
          { label: "Open Guided Lab 6", description: "Compare Correlated vs Circular singular values", kind: "lab", action: { tab: "labs", labId: "la-lab-6" } },
        ],
      },
      {
        id: "la6-lora",
        heading: "2. Why SVD & Low-Rank Powers Modern AI",
        body: "- **Image & Audio Compression:** Keep largest top `k` singular values (`σ₁ ≥ σ₂ ≥ ...`) and zero out noisy microscopic tail modes.\n- **LoRA LLM Fine-Tuning:** Instead of rewriting massive dense `d × d` weight matrices (`d = 4096`), learn thin `d × r` and `r × d` low-rank factors (`r = 16`) capturing almost all task adaptation along top singular subspace directions!",
      },
    ],
  },
];
