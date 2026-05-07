from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

_root = Path(__file__).resolve().parent.parent
_backend_src = _root / "backend" / "src"
if str(_backend_src) not in sys.path:
    sys.path.insert(0, str(_backend_src))

_path = _root / "backend" / "api" / "index.py"
_spec = importlib.util.spec_from_file_location("girlsgirl_backend_entry", _path)
_mod = importlib.util.module_from_spec(_spec)
assert _spec.loader
_spec.loader.exec_module(_mod)
app = _mod.app
