#!/usr/bin/env python3
"""Voces de ElevenLabs en la nube (clave en el secreto ELEVENLABS_API_KEY, nunca se imprime).
  python3 -I tools/cloud/voices.py <job.json relativo a geodoc/> <carpeta de salida en public/voices/>"""
import os, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
job, tag = sys.argv[1], sys.argv[2]
out = ROOT / "public/voices" / tag; out.mkdir(parents=True, exist_ok=True)
env = {**os.environ, "EL_OUT": str(out)}
sys.exit(subprocess.run([sys.executable, "-I", str(ROOT / "tools/cloud/elevenlabs.py"), "tts", str(ROOT / job)], env=env).returncode)
