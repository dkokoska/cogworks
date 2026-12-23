#!/usr/bin/env bash
set -euo pipefail

APP="${1:-all}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
EXPORTS_DIR="$ROOT_DIR/exports"
PYTHON_EXE="$BACKEND_DIR/.venv/bin/python"
GENERATOR_SCRIPT="$BACKEND_DIR/scripts/build_shareables.py"

mkdir -p "$EXPORTS_DIR"

echo "1/4 Generating embeddedData.json & Playbooks..."
"$PYTHON_EXE" "$GENERATOR_SCRIPT"

invoke_portable_build() {
  local single_app_id="$1"
  local out_filename="$2"
  VITE_SINGLE_APP="$single_app_id" npm run build:portable
  cp -f "$EXPORTS_DIR/portable_build/index.html" "$EXPORTS_DIR/$out_filename"
  rm -rf "$EXPORTS_DIR/portable_build"
}

cd "$FRONTEND_DIR"

if [ "$APP" = "all" ]; then
  echo "2/4 Building full-suite portable HTML (exports/cogworks-suite-portable.html)..."
  invoke_portable_build "" "cogworks-suite-portable.html"

  mapfile -t FACTORY_IDS < <("$PYTHON_EXE" -c '
import json, pathlib
data = json.loads(pathlib.Path("src/standalone/embeddedData.json").read_text(encoding="utf-8"))
for f in data.get("factories", []):
    print(f["id"])
')
  echo "3/4 Building single-factory portable HTMLs (${#FACTORY_IDS[@]} factories)..."
  for fid in "${FACTORY_IDS[@]}"; do
    invoke_portable_build "$fid" "${fid}-portable.html"
  done
else
  echo "2/4 Skipping suite build..."
  echo "3/4 Building single-factory portable HTML (exports/${APP}-portable.html)..."
  invoke_portable_build "$APP" "${APP}-portable.html"
fi

echo "4/4 Rebuilding production server bundle (frontend/dist)..."
npm run build

echo ""
echo "Shareables ready in ${EXPORTS_DIR}:"
ls -lh "$EXPORTS_DIR" | awk 'NR>1 {print "  - " $9 " (" $5 ")"}'
