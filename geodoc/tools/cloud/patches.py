#!/usr/bin/env python3
"""Parches de alta resolución con Sentinel-2 cloudless (en la nube, con internet completo).
  python3 -I tools/cloud/patches.py <proyecto> [--until T] [--px 4096]"""
import os, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
a = sys.argv[1:]
env = {**os.environ, "S2": "1"}
sys.exit(subprocess.run([sys.executable, "-I", str(ROOT / "tools/06_patches.py"), str(ROOT / "public/work" / a[0]), *a[1:]], env=env).returncode)
