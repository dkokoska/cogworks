"""Tests for CogWorks v3.6.6: Mobile PWA assets, manifest, service worker & FastAPI headers."""

from __future__ import annotations

import json
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BACKEND_DIR.parent
PUBLIC_DIR = REPO_ROOT / "frontend" / "public"
DIST_DIR = REPO_ROOT / "frontend" / "dist"

sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_pwa_manifest_icons_and_sw_headers():
    manifest_path = PUBLIC_DIR / "manifest.webmanifest"
    sw_path = PUBLIC_DIR / "sw.js"

    assert manifest_path.is_file(), "manifest.webmanifest must exist in frontend/public"
    assert sw_path.is_file(), "sw.js must exist in frontend/public"

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert manifest["display"] == "standalone"
    assert manifest["short_name"] == "CogWorks"
    assert manifest["background_color"] == "#090d16"
    assert manifest["theme_color"] == "#090d16"

    icons = manifest.get("icons", [])
    assert len(icons) == 3
    purposes = {(ic["src"], ic["sizes"], ic["purpose"]) for ic in icons}
    assert ("/icon-192.png", "192x192", "any") in purposes
    assert ("/icon-512.png", "512x512", "any") in purposes
    assert ("/icon-maskable-512.png", "512x512", "maskable") in purposes

    for icon in icons:
        icon_file = PUBLIC_DIR / icon["src"].lstrip("/")
        assert icon_file.is_file() and icon_file.stat().st_size > 1000, f"Missing icon: {icon_file}"

    sw_text = sw_path.read_text(encoding="utf-8")
    assert 'url.pathname.startsWith("/api/")' in sw_text

    if DIST_DIR.exists():
        client = TestClient(app)

        r_manifest = client.get("/manifest.webmanifest")
        assert r_manifest.status_code == 200
        assert "application/manifest+json" in r_manifest.headers.get("content-type", "")
        assert r_manifest.headers.get("cache-control") == "no-cache"

        r_sw = client.get("/sw.js")
        assert r_sw.status_code == 200
        assert "application/javascript" in r_sw.headers.get("content-type", "")
        assert r_sw.headers.get("cache-control") == "no-cache"
