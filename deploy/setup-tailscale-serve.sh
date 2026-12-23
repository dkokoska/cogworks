#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-8001}"
TS_HTTPS_PORT="${TS_HTTPS_PORT:-8443}"

if ! [[ "$TS_HTTPS_PORT" =~ ^[0-9]+$ ]] || { [ "$TS_HTTPS_PORT" -ne 443 ] && { [ "$TS_HTTPS_PORT" -lt 1024 ] || [ "$TS_HTTPS_PORT" -gt 65535 ]; }; }; then
  echo "ERROR: TS_HTTPS_PORT must be 443 or an integer between 1024 and 65535 (got '$TS_HTTPS_PORT')." >&2
  exit 1
fi

echo "==> Configuring Tailscale Serve for CogWorks on http://127.0.0.1:${PORT} (HTTPS port ${TS_HTTPS_PORT})"

# 1. Install Tailscale if missing
if ! command -v tailscale >/dev/null 2>&1; then
  if ! command -v curl >/dev/null 2>&1; then
    echo "ERROR: curl is required to install Tailscale. Run: sudo apt install -y curl" >&2
    exit 1
  fi
  echo "==> Installing Tailscale..."
  curl -fsSL https://tailscale.com/install.sh | sh
fi

# 2. Ensure tailscaled is enabled & running
sudo systemctl enable --now tailscaled

# 3. Connect node to tailnet if not already online
if ! tailscale status >/dev/null 2>&1; then
  echo "==> Starting Tailscale login (open the printed URL in your browser)..."
  sudo tailscale up
fi

# 4. Expose local CogWorks over private HTTPS via Tailscale Serve
echo "==> Enabling Tailscale Serve HTTPS proxy (:${TS_HTTPS_PORT}) -> http://127.0.0.1:${PORT}"
if ! sudo tailscale serve --bg --https="${TS_HTTPS_PORT}" "http://127.0.0.1:${PORT}"; then
  echo "" >&2
  echo "ERROR: tailscale serve failed." >&2
  echo "If this is your first time using Serve, enable MagicDNS and HTTPS Certificates once at:" >&2
  echo "  https://login.tailscale.com/admin/dns" >&2
  echo "Then re-run: ./deploy/setup-tailscale-serve.sh" >&2
  exit 1
fi

echo ""
echo "==> Tailscale Serve status:"
tailscale serve status || true

DNS_NAME="$(tailscale status --json 2>/dev/null | python3 -c 'import json, sys; d=json.load(sys.stdin); print((d.get("Self",{}).get("DNSName") or "").rstrip("."))' 2>/dev/null || true)"
if [ -n "$DNS_NAME" ]; then
  if [ "$TS_HTTPS_PORT" -eq 443 ]; then
    PUBLIC_URL="https://${DNS_NAME}"
  else
    PUBLIC_URL="https://${DNS_NAME}:${TS_HTTPS_PORT}"
  fi
  echo ""
  echo "==> Open CogWorks over private HTTPS (full PWA installability on phone/tablet):"
  echo "    ${PUBLIC_URL}"
fi
