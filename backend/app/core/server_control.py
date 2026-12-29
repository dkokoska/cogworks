"""In-app server status, detached restart/rebuild/stop, and log viewer helpers."""

from __future__ import annotations

import json
import os
import platform
import signal
import socket
import subprocess
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from app.core.registry import SUITE_META

BOOT_ID = uuid.uuid4().hex[:12]
STARTED_AT = datetime.now(timezone.utc)
STARTED_MONO = time.monotonic()

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
RUN_DIR = REPO_ROOT / ".run"
MANAGE_PS1 = REPO_ROOT / "manage.ps1"

VALID_SERVER_ACTIONS = ("restart", "rebuild", "stop")


def default_server_port() -> int:
    """Return configured PORT env var if valid (1024-65535), otherwise 8050."""
    raw = os.environ.get("PORT", "").strip()
    if raw:
        try:
            val = int(raw)
            if 1024 <= val <= 65535:
                return val
        except ValueError:
            pass
    return 8050


def _is_systemd_managed() -> bool:
    """Return True when running on POSIX under a systemd service invocation."""
    return os.name != "nt" and bool(os.environ.get("INVOCATION_ID"))


def get_health_payload() -> dict[str, Any]:
    """Return lightweight server health & boot identity for live reconnect detection."""
    return {
        "status": "ok",
        "app": "cogworks",
        "version": SUITE_META["version"],
        "pid": os.getpid(),
        "boot_id": BOOT_ID,
        "started_at": STARTED_AT.isoformat(),
        "uptime_sec": round(max(0.0, time.monotonic() - STARTED_MONO), 1),
    }


def _detect_lan_ip() -> str:
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            sock.connect(("192.0.2.1", 80))
            ip = sock.getsockname()[0]
            if ip and not ip.startswith("127."):
                return str(ip)
        finally:
            sock.close()
    except Exception:
        pass
    return "127.0.0.1"


def _read_last_control_action() -> Optional[dict[str, Any]]:
    meta_file = RUN_DIR / "last_control_action.json"
    if not meta_file.exists():
        return None
    try:
        data = json.loads(meta_file.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _write_last_control_action(payload: dict[str, Any]) -> None:
    try:
        RUN_DIR.mkdir(parents=True, exist_ok=True)
        meta_file = RUN_DIR / "last_control_action.json"
        tmp_file = RUN_DIR / f"last_control_action.{os.getpid()}.{int(time.time() * 1000)}.tmp"
        tmp_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        os.replace(tmp_file, meta_file)
    except Exception:
        pass


def get_server_status(port: Optional[int] = None) -> dict[str, Any]:
    """Return live process, LAN URL, and restart capability status."""
    lan_ip = _detect_lan_ip()
    eff_port = int(port) if port else default_server_port()
    manage_ok = MANAGE_PS1.exists()
    win_ok = bool(os.name == "nt" and manage_ok)
    systemd_ok = _is_systemd_managed()
    manager_mode = "windows-manage-ps1" if win_ok else ("systemd" if systemd_ok else "manual")
    return {
        "status": "ok",
        "app": "cogworks",
        "version": SUITE_META["version"],
        "pid": os.getpid(),
        "boot_id": BOOT_ID,
        "started_at": STARTED_AT.isoformat(),
        "uptime_sec": round(max(0.0, time.monotonic() - STARTED_MONO), 1),
        "port": eff_port,
        "lan_url": f"http://{lan_ip}:{eff_port}",
        "python_version": platform.python_version(),
        "platform": platform.system(),
        "manage_script_available": manage_ok,
        "supports_restart": bool(win_ok or systemd_ok),
        "supports_stop": win_ok,
        "manager_mode": manager_mode,
        "last_control_action": _read_last_control_action(),
    }


def _tail_lines(path: Path, limit: int) -> list[str]:
    if not path.exists():
        return []
    try:
        raw = path.read_text(encoding="utf-8", errors="replace").splitlines()
        return raw[-limit:]
    except Exception:
        return []


def read_server_logs(tail_lines: int = 80) -> dict[str, Any]:
    """Read tail lines of .run/server.log and .run/server.err.log, or journalctl on Linux systemd."""
    n = min(max(10, int(tail_lines)), 300)
    out_path = RUN_DIR / "server.log"
    err_path = RUN_DIR / "server.err.log"
    if out_path.exists() or err_path.exists():
        return {
            "stdout": _tail_lines(out_path, n),
            "stderr": _tail_lines(err_path, n),
            "stdout_path": str(out_path),
            "stderr_path": str(err_path),
        }
    if os.name != "nt":
        try:
            proc = subprocess.run(
                ["journalctl", "-u", "cogworks.service", "-n", str(n), "--no-pager"],
                capture_output=True,
                text=True,
                timeout=2.5,
            )
            if proc.returncode == 0:
                return {
                    "stdout": proc.stdout.splitlines()[-n:],
                    "stderr": [],
                    "stdout_path": "journalctl -u cogworks.service",
                    "stderr_path": "journalctl -u cogworks.service",
                }
        except (FileNotFoundError, subprocess.TimeoutExpired, OSError):
            pass
    return {
        "stdout": [],
        "stderr": [],
        "stdout_path": str(out_path),
        "stderr_path": str(err_path),
    }


def _spawn_manage_action(action: str, port: int) -> None:
    if os.name != "nt":
        if not _is_systemd_managed():
            raise RuntimeError(
                "In-app restart is supported on Windows (manage.ps1) or Linux systemd (cogworks.service)."
            )
        if action == "stop":
            raise RuntimeError(
                "CogWorks is managed by systemd (Restart=always). Stop it with: sudo systemctl stop cogworks.service"
            )
        if action == "restart":
            helper = f"import os, signal, time; time.sleep(0.7); os.kill({os.getpid()}, signal.SIGTERM)"
            subprocess.Popen(
                [sys.executable, "-c", helper],
                cwd=str(REPO_ROOT),
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                start_new_session=True,
                close_fds=True,
            )
            return
        if action == "rebuild":
            RUN_DIR.mkdir(parents=True, exist_ok=True)
            log_path = RUN_DIR / "control_action.log"
            frontend_dir = REPO_ROOT / "frontend"
            helper = (
                "import os, signal, subprocess, time; "
                "time.sleep(0.3); "
                f"subprocess.run(['npm', 'run', 'build'], cwd={str(frontend_dir)!r}, check=True); "
                f"os.kill({os.getpid()}, signal.SIGTERM)"
            )
            log_file = open(log_path, "w", encoding="utf-8")
            try:
                subprocess.Popen(
                    [sys.executable, "-c", helper],
                    cwd=str(REPO_ROOT),
                    stdin=subprocess.DEVNULL,
                    stdout=log_file,
                    stderr=log_file,
                    start_new_session=True,
                    close_fds=True,
                )
            finally:
                log_file.close()
            return
        raise ValueError(f"Unsupported server action: {action!r}")
    if not MANAGE_PS1.exists():
        raise RuntimeError(f"Server manager script not found at {MANAGE_PS1}")

    ps_script = f"Start-Sleep -Milliseconds 700; & '{str(MANAGE_PS1)}' -Action {action} -Port {int(port)}"
    cmd = ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script]
    base_flags = (
        getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        | getattr(subprocess, "CREATE_NO_WINDOW", 0)
    )
    breakaway_flags = base_flags | getattr(subprocess, "CREATE_BREAKAWAY_FROM_JOB", 0)

    RUN_DIR.mkdir(parents=True, exist_ok=True)
    log_path = RUN_DIR / "control_action.log"
    log_file = open(log_path, "w", encoding="utf-8")
    try:
        try:
            subprocess.Popen(
                cmd,
                cwd=str(REPO_ROOT),
                stdin=subprocess.DEVNULL,
                stdout=log_file,
                stderr=log_file,
                close_fds=True,
                creationflags=breakaway_flags,
            )
        except OSError:
            subprocess.Popen(
                cmd,
                cwd=str(REPO_ROOT),
                stdin=subprocess.DEVNULL,
                stdout=log_file,
                stderr=log_file,
                close_fds=True,
                creationflags=base_flags,
            )
    finally:
        log_file.close()


def trigger_server_action(
    action: str,
    *,
    port: Optional[int] = None,
) -> dict[str, Any]:
    """Validate and schedule a detached restart, rebuild+restart, or stop."""
    clean = (action or "").strip().lower()
    if clean not in VALID_SERVER_ACTIONS:
        raise ValueError("Invalid server action. Expected 'restart', 'rebuild', or 'stop'.")
    eff_port = int(port) if port else default_server_port()
    if eff_port < 1024 or eff_port > 65535:
        raise ValueError("Invalid server port (must be between 1024 and 65535).")

    _write_last_control_action(
        {
            "action": clean,
            "port": eff_port,
            "requested_at": datetime.now(timezone.utc).isoformat(),
            "previous_pid": os.getpid(),
            "previous_boot_id": BOOT_ID,
        }
    )
    _spawn_manage_action(clean, eff_port)

    labels = {
        "restart": "Server restart initiated — reconnecting automatically...",
        "rebuild": "Frontend rebuild & server restart initiated — waiting for bundle & boot...",
        "stop": "Server shutdown initiated.",
    }
    return {
        "ok": True,
        "action": clean,
        "port": eff_port,
        "previous_boot_id": BOOT_ID,
        "previous_pid": os.getpid(),
        "message": labels[clean],
    }
