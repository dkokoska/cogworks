"""Isolate CogWorks pytest runs from live cogworks.db and backend/media."""

from __future__ import annotations

import os
import tempfile

_TMP_ROOT = tempfile.mkdtemp(prefix="cogworks_pytest_")
os.environ.setdefault("COGWORKS_DB_PATH", os.path.join(_TMP_ROOT, "cogworks_test.db"))
os.environ.setdefault("COGWORKS_MEDIA_DIR", os.path.join(_TMP_ROOT, "media"))
