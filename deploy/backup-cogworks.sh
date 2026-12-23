#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

DB_PATH="${COGWORKS_DB_PATH:-$INSTALL_DIR/backend/cogworks.db}"
MEDIA_DIR="${COGWORKS_MEDIA_DIR:-$INSTALL_DIR/backend/media}"
BACKUP_DIR="${COGWORKS_BACKUP_DIR:-$HOME/backups/cogworks}"
KEEP_DB="${COGWORKS_BACKUP_KEEP:-14}"
PYTHON_EXE="$INSTALL_DIR/backend/.venv/bin/python"

if ! [[ "$KEEP_DB" =~ ^[0-9]+$ ]] || [ "$KEEP_DB" -lt 1 ]; then
  echo "ERROR: COGWORKS_BACKUP_KEEP must be a positive integer (got '$KEEP_DB')." >&2
  exit 1
fi

if [ ! -f "$DB_PATH" ]; then
  echo "ERROR: Database not found at $DB_PATH" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/media"
chmod 700 "$BACKUP_DIR" "$BACKUP_DIR/db"

TMP_DB="$(mktemp "$BACKUP_DIR/db/.cogworks-tmp-XXXXXX.db")"
trap 'rm -f "$TMP_DB"' EXIT

# 1. Safe online SQLite backup (WAL-safe, never raw cp)
if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$DB_PATH" ".timeout 5000" ".backup '$TMP_DB'"
  INTEGRITY="$(sqlite3 "$TMP_DB" "PRAGMA integrity_check;" | tr -d '\r\n')"
elif [ -x "$PYTHON_EXE" ]; then
  INTEGRITY="$("$PYTHON_EXE" - "$DB_PATH" "$TMP_DB" <<'PY'
import sqlite3, sys
src_path, dst_path = sys.argv[1], sys.argv[2]
src = sqlite3.connect(src_path, timeout=5.0)
dst = sqlite3.connect(dst_path)
try:
    src.backup(dst)
    row = dst.execute("PRAGMA integrity_check;").fetchone()
    print(row[0] if row else "error")
finally:
    dst.close()
    src.close()
PY
)"
else
  echo "ERROR: Neither sqlite3 nor $PYTHON_EXE is available for online backup." >&2
  exit 1
fi

if [ "$INTEGRITY" != "ok" ]; then
  echo "ERROR: SQLite integrity_check failed: $INTEGRITY" >&2
  exit 1
fi

# 2. Compress snapshot & lock permissions (app_settings may contain API keys)
STAMP="$(date -u +%Y%m%d-%H%M%S)"
OUT_ARCHIVE="$BACKUP_DIR/db/cogworks-${STAMP}.db.gz"
gzip -9 -c "$TMP_DB" > "$OUT_ARCHIVE"
chmod 600 "$OUT_ARCHIVE"

# 3. Prune snapshots beyond KEEP_DB newest files
mapfile -t ARCHIVES < <(find "$BACKUP_DIR/db" -maxdepth 1 -type f -name 'cogworks-*.db.gz' | sort -r)
REMOVED=0
if [ "${#ARCHIVES[@]}" -gt "$KEEP_DB" ]; then
  for old_file in "${ARCHIVES[@]:$KEEP_DB}"; do
    rm -f "$old_file"
    REMOVED=$((REMOVED + 1))
  done
fi
RETAINED="$(( ${#ARCHIVES[@]} - REMOVED ))"

# 4. Mirror media directory (no --delete so accidentally removed assets stay recoverable)
MEDIA_STATUS="skipped (not found)"
if [ -d "$MEDIA_DIR" ]; then
  if command -v rsync >/dev/null 2>&1; then
    rsync -a "$MEDIA_DIR/" "$BACKUP_DIR/media/"
  else
    cp -a "$MEDIA_DIR/." "$BACKUP_DIR/media/"
  fi
  MEDIA_STATUS="$BACKUP_DIR/media"
fi

ARCHIVE_SIZE="$(du -h "$OUT_ARCHIVE" | awk '{print $1}')"
echo "==> CogWorks backup complete"
echo "    DB archive: $OUT_ARCHIVE ($ARCHIVE_SIZE, integrity: $INTEGRITY)"
echo "    Snapshots:  $RETAINED kept (pruned $REMOVED, limit $KEEP_DB)"
echo "    Media sync: $MEDIA_STATUS"
