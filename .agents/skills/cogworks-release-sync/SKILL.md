---
name: cogworks-release-sync
description: >-
  Use this skill when preparing a CogWorks GitHub release: auditing for secrets or
  proprietary files, refreshing README metrics and showcase screenshots, tagging vX.Y.Z,
  pushing to origin, and updating the GitHub repository About description and topics.
---

# CogWorks GitHub Release & Docs Sync

## 1. Verify Code, Tests & Live Server
1. Run backend test suite:
   ```powershell
   Set-Location C:\cogworks\backend; C:\cogworks\backend\.venv\Scripts\python.exe -m pytest -v
   ```
2. Verify frontend production build succeeds (`npm run build` in `C:\cogworks\frontend`) and the live server on `http://localhost:8050/` serves the target version.

## 2. Secret, Local-Data & Proprietary Audit
Run in `C:\cogworks`:
```powershell
Set-Location C:\cogworks
$bad = git ls-files | Where-Object { $_ -match '\.(db|db-shm|db-wal|sqlite|sqlite3|xlsx|env|pem|key|crt|adbkey)$|(^|/)\.run/|(^|/)exports/|(^|/)dist/' }
Write-Output ("Bad tracked files: " + ($bad | Measure-Object).Count)
git grep -nE 'AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY'
Write-Output "SECRET_GREP_EXIT=$LASTEXITCODE"
```
Confirm `Bad tracked files: 0`, `SECRET_GREP_EXIT=1`, and no proprietary/Credenza helper code is tracked.

## 3. Refresh README & Showcase Screenshots
1. Update `C:\cogworks\README.md` with exact observed counts (version badge, total studios, Lore/Forge/Missions breakdown, SM-2 card count, pytest test count, and new showcase entries).
2. Capture fresh `1600x1050` screenshots of the hub and newly added studios on `http://localhost:8050/` using the `browser` subagent.
3. Verify each screenshot path against the host's `BROWSER_HOST_FACTS` `latest_screenshot` output, then copy into `C:\cogworks\docs\screenshots\`.
4. Commit `README.md` and `docs/screenshots/` locally on `main`.

## 4. Approval Gate, Tag, Push & About Sync
1. Unless the user already explicitly approved pushing in the current turn, present the **Pre-Push Approval Summary** (`git log origin/main..HEAD --oneline`, `git diff --stat origin/main..HEAD`, audit results, test/build status, and proposed tag `vX.Y.Z`) and wait for explicit approval.
2. After approval, tag and push (outside sandbox):
   ```powershell
   Set-Location C:\cogworks; git tag -a vX.Y.Z -m "CogWorks vX.Y.Z: <summary>"; git push origin main; git push origin vX.Y.Z
   ```
3. Sync GitHub About description and topics and verify with `gh repo view`:
   ```powershell
   gh repo edit dkokoska/cogworks --description "<updated description>" --add-topic "<topic>"
   gh repo view dkokoska/cogworks --json description,repositoryTopics,url
   ```
