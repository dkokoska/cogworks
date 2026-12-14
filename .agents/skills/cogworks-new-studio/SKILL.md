---
name: cogworks-new-studio
description: >-
  Use this skill when adding a new Lore, Forge, or Mission studio to CogWorks,
  ensuring backend registration, frontend lazy routing, taxonomy/graph/bridge wiring,
  offline standalone support, tests, and live browser verification stay aligned.
---

# Adding a New CogWorks Studio

Follow this checklist whenever creating a new studio (`<id>`) so backend, frontend, taxonomy, offline mode, and tests stay in parity.

## 1. Backend Factory & Registration
1. Create `backend/app/factories/<id>/` with:
   - `__init__.py`
   - `data.py` — curriculum chapters (including Ch. 0 prerequisites/roadmap), interactive presets, quiz/drill items, and SM-2 cards.
   - `engine.py` — deterministic local simulation/computation functions (no external solver URLs).
   - `playbook.py` — practical playbooks/heuristics.
   - `router.py` — FastAPI `APIRouter` mounted under `/api/<id>` plus curriculum, lab endpoints, quiz check, and playbook route.
2. Register the studio in `backend/app/core/registry.py` (set `wing` to `"lore"`, `"forge"`, or `"missions"`, icon, accent, card counts, and bump suite version).
3. If the studio connects to Frontier Deep Dives or Missions, wire cross-links in `backend/app/factories/deepdive/service.py` (or the relevant Mission router).

## 2. Frontend Studio & Core Wiring
1. Create `frontend/src/factories/<id>/`:
   - `<Name>FactoryApp.tsx` (lazy-loaded studio shell)
   - `codexData.ts` (rich Codex articles & formulas)
   - `components/*.tsx` (interactive SVG/Canvas labs; verify no hover jitter and no popout clipping)
2. Wire the studio across shared frontend registries:
   - `frontend/src/App.tsx` — lazy route for `/factory/<id>`
   - `frontend/src/core/types.ts` & `frontend/src/core/api.ts` — TypeScript types & typed API client methods
   - `frontend/src/core/factoryTaxonomy.ts` — assign wing and (for `lore`) one of the 8 academic fields
   - `frontend/src/core/loreRegistry.ts`, `codexIntroChapters.ts`, `curriculumGraph.ts`, `conceptBridges.ts`, `conceptGlossary.ts`, `learningTracks.ts`, `loreCuriosity.ts`, `toyDemos.ts`
   - `frontend/src/core/components/GuidedTour.tsx`, `SocraticTutorPanel.tsx`, and `frontend/src/core/pages/SuiteHomePage.tsx` (icon/shortcut if new)
   - `frontend/src/standalone/offlineStore.ts` — add offline fallback entry

## 3. Tests, Build & Live Verification
1. Add dedicated pytest coverage in `backend/tests/test_<version>_<id>.py` covering curriculum completeness, deterministic engine endpoints, quiz/playbook, and snapshot/SRS parity.
2. Update any suite-count/version assertions in `backend/tests/test_core_srs_suite.py` and version-parity tests.
3. Run backend tests:
   ```powershell
   Set-Location C:\cogworks\backend; C:\cogworks\backend\.venv\Scripts\python.exe -m pytest -v
   ```
4. Build frontend production bundle:
   ```powershell
   Set-Location C:\cogworks\frontend; npm run build
   ```
5. Restart the live local server on `http://localhost:8050/` and verify `/api/suite` reports the new version and studio count.
6. Verify the new studio in a live browser (`browser` subagent) across tabs and interactive controls with zero console/page errors, then commit locally on `main`.
