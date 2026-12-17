---
description: CogWorks workspace rules — local-first invariants, four-wing taxonomy, calm desktop/tablet UX standards, test safety, and Option B GitHub sync gate
---

# CogWorks Workspace Guidelines

## GitHub Sync Approval Gate (Option B) & Public Repo Hygiene
- **Never** run `git push`, `gh repo edit`, `gh pr merge`, or `gh release create` without explicit user approval in the current turn.
- Verified changes may be committed locally on `main`; leave `origin/main` untouched until the user asks to sync or push.
- Before any push, confirm **zero** proprietary or personal code/data is staged (no Credenza/Alpha import helpers, no `*.db*`, `*.sqlite*`, `*.xlsx`, `.env*`, `*.pem`, `*.key`, `.run/`, or `exports/`), verify `.githooks/pre-push` is active, and present a **Pre-Push Approval Summary** (commits/files, secret audit, `pytest -v` + `npm test` + `npm run build` status, and proposed `vX.Y.Z` tag).

## Product & Architectural Invariants
- **Pure learning, no grades:** Design studios for curiosity, intuition, and mastery — never add letter grades, punitive scoring, or corporate LMS framing.
- **100% local-first & keyless:** All math solvers, interactive labs, publishing exporters (Book HTML / EPUB 3), and simulations must run deterministically locally (SymPy/NumPy/RDKit/canvas/SVG) with optional local Ollama or user-supplied Gemini narration. Never link out to third-party paid/hosted solvers (e.g., Symbolab, Wolfram).
- **Four-wing taxonomy:**
  - `forge` — *build & apply*: Applied craft, tools & reasoning workbenches (never "Wield" in new UI copy).
  - `press` — *write & publish*: Writing, grading & typesetting studios (`inkwell`, `scoop`).
  - `lore` — *learn & master*: University disciplines organized into the 8 academic fields (`Foundations`, `Math`, `Physics`, `Chemistry`, `Life & Mind`, `Computing & AI`, `Society & Arts`, `Philosophy & Religion`).
  - `missions` — *deep dives & exams*: High-stakes exam & frontier deep-dive studios (CISSP, MCAT, LSAT, Chemistry PhD Quals, Frontier Deep Dives) cross-linked to relevant `lore` studios; default Missions to **Frontier Deep Dives** with a separate **Exams & Certs** tab (never an "All Missions" tab).
- **Workspace isolation:** Keep `c:\stockpicker` untouched when working in `C:\cogworks`.

## Display, Calm Entry & Tablet UX Standards
- **Target displays:** Samsung 57" dual-4K ultrawide (typically a 1/3–1/2 right-side browser pane) and Galaxy Tab S12+ tablet.
- **Calm, uncluttered entry screens:**
  - Lore studios default to **Explore Map** (`defaultTab: "overview"`, `Explore Map` first on the left) with **Chapter 0** embedded right on the map (`ChapterZeroMapPanel`) alongside unit cards, while the **Codex** tab opens directly on **Chapter 1** (keeping Ch. 0 accessible in the Codex sidebar, with minimal top-right actions `Videos`, `Listen 1x`, `Focus Reader`).
  - Tools and practice views open on a calm, single-focus default (tuck presets into an `Examples` drawer; render one practice mode at a time rather than stacked walls).
  - Never leak raw markdown (`**bold**`) into React UI text; always route prose through inline emphasis/concept renderers.
- **Hub & navigation layout:**
  - Use an alphabetical **Jump-to-Studio** dropdown in the Hub header, a distraction-free **Daily Spark** pill (no streak/item count badge), wing tabs without noisy studio counts, and **3-column A→Z** whole-card clickable studio cards showing the **Chapter 0 curiosity hook**, quiet 1-line subtitle, and slim KPI strip (no tag lists or redundant open buttons).
- **Lore studio chrome & Proving Grounds:**
  - Label the practice tab **Proving Grounds** (never "Play & Refresh").
  - Keep **Guided Labs** off the top tab bar — expose it via the minimized-by-default right-aligned **`Lab Guide`** toggle on `LoreTabBar` opening a top-right floating companion panel alongside Codex, Play Labs, and Proving Grounds.
  - In Proving Grounds flashcards (`SrsDeckPanel`), never render `formula_or_smiles` on the front of a card (move strictly to the revealed Answer side and label `SMILES` only for valid chemistry strings, otherwise `Key Formula / Takeaway`), format inline backticks (`` `code` ``) cleanly (`splitInlineCode`), and keep Step 1/Step 2 cues + the optional scratchpad box.
- **Concept popovers & Inkwell rubrics:**
  - Require word-boundary matching and suppress bare ambiguous words (`prior`, `cent`, `limit`, `trace`) in `<ConceptText>` glossaries so normal prose never false-tags.
  - Clearly label specialized Inkwell rubric suites by audience/track (e.g., `Pre-Med & Medical School`, `Chem PhD & Graduate Research`).
- **Tablet-first touch & form ergonomics:**
  - Keep touch targets `>= 40px–44px` (`touch-manipulation`), include 1-tap `Clear (×)` buttons on text inputs, and provide compact quick-symbol bars/keypads whenever raw ASCII syntax is tedious on virtual keyboards.
  - Interactive canvases must use unified `PointerEvent` (`touch-action: none`) for tap/drag inspection & pan rather than mouse-only `onMouseMove`.
  - Never display dead/ignored controls (e.g., bounds inputs that don't auto-replot or aren't applied to the active plot mode).
  - For `<input type="number">`, ensure `min` is aligned with `step` (or use `step="any"` / `step="1"`) so browser HTML5 validation never blocks valid preset values.
- **No clipped popouts, hover jitter, or header bloat:** Keep global utilities consolidated under the Hub **Preferences** menu, keep modals scrollable (`max-h-[85vh] overflow-y-auto`), and never trigger layout reflow on hover.
- **Live reload & version verification:** After backend route/registry changes or `npm run build`, remind the user to restart CogWorks (`manage.ps1` / `http://localhost:8050/`) before live testing or capturing Hub version screenshots.

## Backend Test & API Invariants
- **Suite metadata route:** The backend suite info endpoint is `/api/suite/info` (not `/api/suite`).
- **Backend LLM hook & route hygiene:** Call `app.core.ai_engine.generate_text` for backend LLM hooks (never nonexistent `app.core.ai.call_llm`), and maintain zero duplicate `(method, path)` FastAPI routes across routers (guarded by `test_v320_backend_hygiene.py`).
- **Frontend shared types & launch contract:** Keep `frontend/src/core/types.ts` (`SrsCard`) and `launchFactory(factoryId, tour?, initialTab?)` positional signatures consistent.
- **Isolated test databases:** Every new `backend/tests/test_*.py` file must set `os.environ["COGWORKS_DB_PATH"]` to a file under `tempfile.gettempdir()` and insert `BACKEND_DIR` into `sys.path` *before* importing `app.main`, so tests never touch `C:\cogworks\backend\cogworks.db` and run cleanly on Linux CI.
