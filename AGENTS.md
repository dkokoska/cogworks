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
- **Workspace isolation:** Keep unrelated sibling workspaces untouched when working in `/home/david/cogworks`.
- **Vercel web edition (`cogworks.live`) isolation:** Gate Vercel-only SDKs (e.g., `@vercel/analytics/react`) strictly behind `import.meta.env.VITE_WEB_APP === "true"` (defined only in `vite.vercel.config.ts`) so local self-hosted (`npm run build`), GitHub Pages (`build:pages`), and Portable (`build:portable`) builds tree-shake them completely out. Keep `_vercel/` excluded from `vercel.json` SPA catch-all rewrites and bypassed in `frontend/public/sw.js` (bumping `CACHE_NAME` whenever `sw.js` changes), and keep `frontend/package-lock.json` updated alongside `package.json` (`vercel.json` runs `npm ci`).

## Display, Calm Entry & Tablet UX Standards
- **Target displays:** Samsung 57" dual-4K ultrawide (typically a 1/3–1/2 right-side browser pane) and Galaxy Tab S12+ tablet.
- **Calm, uncluttered entry screens:**
  - Lore studios default to **Explore Map** (`defaultTab: "overview"`, `Explore Map` first on the left) with **Unit 0** embedded right on the map (`ChapterZeroMapPanel`) alongside unit cards (using `Unit 0`, `Unit 1..N` consistently across Explore Map and Codex — never mix "Chapter" and "Unit", and omit `"Self-paced · Zero grades"`), while the **Codex** tab opens directly on **Unit 1** (keeping Unit 0 accessible in the Codex sidebar, with quiet top-right actions `Videos`, `Listen 1x`, `Ask Athena`, `Focus Reader`).
  - Keep colors outside the Codex reader and keep only **one** quiet `Ask Athena` button in the Codex Unit Hero bar (never repeated per-section `Ask Athena` pills; rely on highlight-to-Athena for specific passages).
  - Tools and practice views open on a calm, single-focus default (tuck presets into an `Examples` drawer; render one practice mode at a time rather than stacked walls; show focused creation views for `+ Custom Deep Dive` or new cases without an unrelated background dossier behind the form).
  - Use calm tinted buttons (`bg-<color>-500/15`–`/20` + `border-<color>-500/40`–`/50`) instead of aggressive solid neon CTAs, and avoid tiny fiddly `<input type="number">` spinner arrows where clean text/slider controls fit better.
  - Never leak raw markdown (`**bold**`) into React UI text; always route prose through inline emphasis/concept renderers.
- **Branding, Athena Persona & Hub Hierarchy:**
  - Keep the Hub header branded **CogWorks Curiosity Factory** with a quiet inline version string (no version pill) and the text-free **Platinum & Ice-Cyan Athena Owl Cog** icon (`cogworks-icon.png`, `favicon-64.png`, and `frontend/public/` favicons).
  - Brand the Socratic Coach strictly as **Athena** across core UI (`Atlas & Athena`, `AI Engine & Athena Routing`, global `AthenaDrawer`, `Ctrl+K` `Ask Athena` row, Daily Spark `Ask Athena`, Proving Grounds `Show Me`, and Living Codex `Add to Unit` / `Grow Unit` saving).
  - Keep the **4 Hub Wing tabs (`Lore`, `Forge`, `Press`, `Missions` via `folderTabClass(..., "lg")`)** visibly larger (`15px`, `18px` emblems) than the slimmer `30px` top utility bar (`Learning Map`, `Concept Bridges`, `Ask Athena`, `Video Library`, `Daily Spark` with `"Applied"` pill — never `"Wield"`, `Search`, `Preferences`), applying `.no-scrollbar` + `overflow-y-hidden` on horizontal tab strips so Windows never renders stray scrollbar stubs.
  - Use the alphabetical **Jump-to-Studio** dropdown beside wing tabs, a distraction-free **Daily Spark** pill (no streak/item count badge), wing tabs without noisy studio counts, and **3-column A→Z** whole-card clickable studio cards showing the **Unit 0 curiosity hook**, quiet 1-line subtitle, and slim KPI strip (no tag lists or redundant open buttons).
- **Theme-Aware Frosted Glass UI:**
  - Share the `useGlassSurface()` + `<GlassOpacityControl />` (`15–65%` frosted slider, default `45%`, 1-click Solid toggle) + `.cw-glass-surface` CSS (`index.css`) across global overlays (`AthenaDrawer`, `VideoStudioDrawer`, `QuickJumpModal`, `DailySparkModal`, `ConceptBridgesModal`, `ProvingShowMeModal`, `AiSettingsModal`, `ServerControlModal`), keeping `bg-black` media embeds opaque and using floating `inset-y-3 right-3 rounded-2xl` panels with light backdrops when frosted.
- **Video Studio, PiP & Curated Packs:**
  - Layer `VideoPipPlayer` above `AthenaDrawer` (`z-[88]` > `z-[85]`), bottom-left docked for side-by-side Athena work, with Wide PiP up to `min(88vw, 960px)` / `max-h-[75vh]` + viewport-bounds clamping on resize toggle, and always call `closePiP()` when expanding back into the Video Studio drawer.
  - Live-verify every curated YouTube ID via YouTube `oembed` (`HTTP 200`) before adding to `backend/app/core/video_curated_packs.py`, keep curated installs idempotent & offline-safe, keep third-party `<img>` thumbnails guarded with `onError` fallbacks, and register `/curated` routes strictly before `/{video_id}` in `video_router.py`.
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
- **Live reload & version verification:** After backend route/registry changes or `npm run build`, remind the user to restart CogWorks (`sudo systemctl restart cogworks.service` / `http://127.0.0.1:8001/` on Linux, or `manage.ps1` / `http://localhost:8050/` on Windows) before live testing or capturing Hub version screenshots.

## Backend Test & API Invariants
- **Suite metadata route:** The backend suite info endpoint is `/api/suite/info` (not `/api/suite`).
- **Backend LLM hook & route hygiene:** Call `app.core.ai_engine.generate_text` for backend LLM hooks (never nonexistent `app.core.ai.call_llm`), and maintain zero duplicate `(method, path)` FastAPI routes across routers (guarded by `test_v320_backend_hygiene.py`).
- **Frontend shared types & launch contract:** Keep `frontend/src/core/types.ts` (`SrsCard`) and `launchFactory(factoryId, tour?, initialTab?)` positional signatures consistent.
- **React hook ordering, frontend test runner & GitHub Pages parity:**
  - Declare all React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useGlassSurface`) strictly before any conditional early `return` (`if (!open) return null;`) — `tsc` does not catch hook-order violations that crash at runtime.
  - Register every new `frontend/tests/*.test.ts(x)` file in the explicit `entries` array inside `frontend/scripts/run-tests.mjs` and confirm the suite count increases under `npm test`.
  - Verify `npm run build:pages` passes cleanly alongside `npm run build` before any release push (GitHub Pages auto-deploys on push to `main`).
- **Isolated test databases:** Every new `backend/tests/test_*.py` file must set `os.environ["COGWORKS_DB_PATH"]` to a file under `tempfile.gettempdir()` and insert `BACKEND_DIR` into `sys.path` *before* importing `app.main`, so tests never touch `backend/cogworks.db` and run cleanly on Linux CI.
