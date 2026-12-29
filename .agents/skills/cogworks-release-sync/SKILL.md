---
name: cogworks-release-sync
description: >-
  Use this skill when preparing a CogWorks GitHub release: running backend & frontend tests,
  auditing for secrets or proprietary files, refreshing README metrics and verified 1440x900 showcase screenshots,
  running the Option B approval gate, tagging vX.Y.Z, pushing to origin, and polishing GitHub About metadata.
---

# CogWorks GitHub Release & Docs Sync

## 1. Verify Code, Tests & Build
1. When bumping `SUITE_META["version"]` in `backend/app/core/registry.py`, run `git -C /home/david/cogworks grep -n "<old-version>"` to also update the fallback badge in `frontend/src/core/pages/SuiteHomePage.tsx` and the backend version-parity pytest assertions.
2. Rebuild shareables *after* bumping `registry.py` and *before* `npm run build` so `frontend/src/standalone/embeddedData.json` carries the updated `vX.Y.Z` version and all active studios:
   ```bash
   (cd /home/david/cogworks/backend && .venv/bin/python scripts/build_shareables.py)
   ```
3. Run full backend pytest suite (confirm `0` failures and untouched `cogworks.db`):
   ```bash
   (cd /home/david/cogworks/backend && .venv/bin/python -m pytest -v)
   ```
4. Run frontend unit tests, production build, Vercel web build & GitHub Pages demo build:
   ```bash
   (cd /home/david/cogworks/frontend && npm test && npm run build && npm run build:vercel && npm run build:pages)
   ```
5. Check whether the live server on `http://127.0.0.1:8001/` has already been restarted (`sudo systemctl restart cogworks.service`) to serve the bumped `vX.Y.Z` version from `/api/suite/info`. If it still reports the previous version, **do not overwrite `docs/screenshots/01-hub.png` yet** — remind the user to restart first, then capture `01-hub.png`.

## 2. Secret, Local-Data & Proprietary Audit
Run in `/home/david/cogworks`:
```bash
git -C /home/david/cogworks ls-files | grep -E '\.(db|db-shm|db-wal|sqlite|sqlite3|xlsx|env|pem|key|crt|adbkey)$|(^|/)\.run/|(^|/)exports/|(^|/)dist/' || true
git -C /home/david/cogworks diff origin/main..HEAD | grep -E 'AIza[0-9A-Za-z_-]{15,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|BEGIN [A-Z ]*PRIVATE KEY' || true
```
Confirm `0` bad tracked files, `0` secret matches, and no proprietary/Credenza helper code is tracked.

## 3. Refresh README & Showcase Screenshots
1. Update `/home/david/cogworks/README.md` with exact observed counts (version badge, total workspaces, 4-wing Forge/Press/Lore/Missions breakdown, backend pytest count, frontend `npm test` count, and showcase entries).
2. Capture fresh `1440x900` screenshots on `http://127.0.0.1:8001/` using the `browser` subagent (`Model: "flash"`).
   - **One capturer per target PNG:** Only a browser subagent's final step screenshot is exported into the sandbox-accessible `browser_evidence/<subagent-id>/final_step_N.png`. When updating multiple screenshots, run one focused `flash` capturer per target PNG so every file is host-verified in `BROWSER_HOST_FACTS` and copyable into `/home/david/cogworks/docs/screenshots/` without sandbox permission errors.
   - Inspect each copied PNG with `read_file` to verify crisp layout, zero clipping, and accurate version badge.
3. Commit version bump, tests, `README.md`, and `docs/screenshots/` locally on `main`.

## 4. Option B Approval Gate, Tag, Push & About Sync
1. Unless the user already explicitly approved pushing in the current turn, present the **Pre-Push Approval Summary** (`git log origin/main..HEAD --oneline`, `git diff --stat origin/main..HEAD`, audit results, test/build status, proposed tag `vX.Y.Z`, and restart reminder if needed) and wait for explicit approval (`"push it"` / `"approved"`).
2. After approval, tag locally and push:
   ```bash
   git -C /home/david/cogworks tag -a vX.Y.Z -m "CogWorks vX.Y.Z: <summary>"
   git -C /home/david/cogworks push origin main vX.Y.Z
   ```
   When creating a GitHub Release with `gh release create`, write multiline release notes to a scratch file and pass `--notes-file <path>`.
3. When asked to refresh GitHub About metadata, craft concise, polished copy (< 350 chars, clear value proposition rather than dry counts) and up to 20 topics:
   ```bash
   gh repo edit dkokoska/cogworks --description "<polished description>" --add-topic "<topic>"
   gh repo view dkokoska/cogworks --json description,repositoryTopics
   ```
