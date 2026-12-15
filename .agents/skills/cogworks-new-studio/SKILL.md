---
name: cogworks-new-studio
description: >-
  Use this skill when adding a new Lore, Forge, Press, or Mission studio to CogWorks,
  ensuring backend registration, Ch. 0 Codex onboarding, frontend lazy routing,
  taxonomy/graph/bridge wiring, offline standalone support, isolated tests, and live browser verification stay aligned.
---

# Adding a New CogWorks Studio

Follow this checklist whenever creating a new studio (`<id>`) so backend, frontend, taxonomy, offline mode, and tests stay in parity.

## 1. Backend Factory & Registration
1. Create `backend/app/factories/<id>/` with:
   - `__init__.py`
   - `data.py` — curriculum chapters (including Ch. 0 prerequisites/roadmap), interactive presets, quiz/drill items, and SM-2 cards.
   - `engine.py` — deterministic local simulation/computation functions (no external solver URLs).
   - `playbook.py` — practical playbooks/heuristics.
   - `router.py` — FastAPI `APIRouter` mounted under `/api/factories/<id>` plus curriculum, lab endpoints, quiz check, and playbook route.
2. Register the studio in `backend/app/core/registry.py` (set `wing` to `"lore"`, `"forge"`, `"press"`, or `"missions"`, icon, accent, card counts, and bump suite version).
3. If the studio connects to Frontier Deep Dives, Missions, or cross-studio thinking handoffs, wire links in `backend/app/factories/deepdive/service.py`, the relevant Mission router, or `frontend/src/core/thinkingHandoffs.ts`.

## 2. Frontend Studio & Core Wiring
1. Create `frontend/src/factories/<id>/`:
   - `<Name>FactoryApp.tsx` (lazy-loaded studio shell; for Codex-led studios set `defaultTab: "codex"` so Chapter 0 opens first)
   - `codexData.ts` (rich Codex chapters & formulas; ensure inline bold/math formatting renders cleanly)
   - `components/*.tsx` (interactive SVG/Canvas labs using unified `PointerEvent` + `touch-action: none`, `>= 40px–44px` tablet touch targets, no hover jitter, no popout clipping)
2. Wire the studio across shared frontend registries:
   - `frontend/src/App.tsx` — lazy route for `/factory/<id>`
   - `frontend/src/core/types.ts` & `frontend/src/core/api.ts` — TypeScript types & typed API client methods
   - `frontend/src/core/factoryTaxonomy.ts` — assign wing (`forge` / `press` / `lore` / `missions`) and (for `lore`) academic field
   - `frontend/src/core/components/CogWorksArt.tsx` — map domain SVG hero motif for Chapter 0 if new domain
   - `frontend/src/core/loreRegistry.ts`, `codexIntroChapters.ts`, `curriculumGraph.ts`, `conceptBridges.ts`, `conceptGlossary.ts`, `learningTracks.ts`, `loreCuriosity.ts`, `toyDemos.ts`
   - `frontend/src/core/components/GuidedTour.tsx`, `SocraticTutorPanel.tsx`, and `frontend/src/core/pages/SuiteHomePage.tsx` (icon/shortcut if new)
   - `frontend/src/standalone/offlineStore.ts` — add offline fallback entry

## 3. Isolated Tests, Build & Live Verification
1. Add dedicated pytest coverage in `backend/tests/test_<version>_<id>.py` with temp SQLite isolation at top **before** importing `app.main`:
   ```python
   _TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_<version>_<id>.db"
   if _TMP_DB.exists():
       _TMP_DB.unlink()
   os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)
   ```
2. Update suite-count/version assertions in `backend/tests/test_core_srs_suite.py` and version-parity tests (verify via `GET /api/suite/info`).
3. Run backend & frontend verification:
   ```powershell
   Set-Location C:\cogworks\backend; .\.venv\Scripts\python.exe -m pytest -v
   Set-Location C:\cogworks\frontend; npm test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm run build
   ```
4. Confirm `C:\cogworks\backend\cogworks.db` is untouched in `git status`, remind the user to restart CogWorks (`http://localhost:8050/`), and verify the new studio on desktop (`1440x900`) and tablet (`820x1180`) via `browser` subagent (`Model: "flash"`) with zero console errors before committing locally on `main`.
