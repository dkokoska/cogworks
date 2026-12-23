#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SERVICE_USER="${SUDO_USER:-$USER}"
PORT="${PORT:-8001}"

echo "==> Installing CogWorks from $INSTALL_DIR (user: $SERVICE_USER, port: $PORT)"

# 1. Python virtual environment + backend dependencies
if ! command -v python3 >/dev/null 2>&1; then
  echo "ERROR: python3 is required. Run: sudo apt install -y python3 python3-venv python3-pip" >&2
  exit 1
fi

cd "$INSTALL_DIR/backend"
if [ ! -d ".venv" ]; then
  python3 -m venv .venv
fi
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements.txt

# Normalize migrated media permissions (NTFS/SMB copies often arrive as 0707)
if [ -d "$INSTALL_DIR/backend/media" ]; then
  chmod 755 "$INSTALL_DIR/backend/media"
  find "$INSTALL_DIR/backend/media" -mindepth 1 -maxdepth 1 -type d -exec chmod 755 {} +
fi

# 2. Frontend production build
if ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: npm is required to build the UI. Install Node.js 20+." >&2
  exit 1
fi

cd "$INSTALL_DIR/frontend"
if [ -f "package-lock.json" ]; then
  npm ci
else
  npm install
fi
npm run build

# 3. Git hooks
if [ -d "$INSTALL_DIR/.githooks" ]; then
  git -C "$INSTALL_DIR" config core.hooksPath .githooks || true
fi

# 4. Install systemd service + daily online backup timer
render_unit() {
  local src="$1"
  local dst="$2"
  local tmp_unit
  tmp_unit="$(mktemp)"
  sed -e "s|__USER__|$SERVICE_USER|g" -e "s|__INSTALL_DIR__|$INSTALL_DIR|g" "$src" > "$tmp_unit"
  sudo cp "$tmp_unit" "$dst"
  rm -f "$tmp_unit"
}

render_unit "$INSTALL_DIR/deploy/cogworks.service" /etc/systemd/system/cogworks.service
render_unit "$INSTALL_DIR/deploy/cogworks-backup.service" /etc/systemd/system/cogworks-backup.service
sudo cp "$INSTALL_DIR/deploy/cogworks-backup.timer" /etc/systemd/system/cogworks-backup.timer

sudo systemctl daemon-reload
sudo systemctl enable cogworks.service cogworks-backup.timer
sudo systemctl restart cogworks.service
sudo systemctl start cogworks-backup.timer

# 5. Startup healthcheck
echo "==> Waiting for http://127.0.0.1:${PORT}/api/health ..."
HEALTH_OK=0
for _ in $(seq 1 30); do
  if "$INSTALL_DIR/backend/.venv/bin/python" -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:${PORT}/api/health', timeout=2).read()" >/dev/null 2>&1; then
    HEALTH_OK=1
    break
  fi
  sleep 0.5
done

if [ "$HEALTH_OK" -ne 1 ]; then
  echo "ERROR: CogWorks failed healthcheck on port ${PORT}. Recent logs:" >&2
  journalctl -u cogworks.service -n 25 --no-pager >&2 || true
  exit 1
fi

HOST_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || echo '<atlas-ip>')"
SUBNET="192.168.1.0/24"
if [[ "$HOST_IP" =~ ^([0-9]+\.[0-9]+\.[0-9]+)\.[0-9]+$ ]]; then
  SUBNET="${BASH_REMATCH[1]}.0/24"
fi

echo ""
echo "==> CogWorks is running and healthy!"
echo "    URL:          http://${HOST_IP}:${PORT}"
echo "    Atlas Proxy:  http://127.0.0.1:3000/proxy/cogworks"
echo "    Backup timer: systemctl list-timers cogworks-backup.timer"
echo ""
echo "Optional firewall rule (adjust subnet if needed):"
echo "    sudo ufw allow from ${SUBNET} to any port ${PORT} proto tcp"
echo ""
echo "Optional private HTTPS + tablet/phone PWA via Tailscale Serve:"
echo "    ./deploy/setup-tailscale-serve.sh"
