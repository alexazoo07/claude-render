#!/usr/bin/env bash
# Instalación completa del motor (Linux/macOS/WSL o GitHub Actions). Idempotente.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "== dependencias Node (versiones fijadas en package-lock.json)"; npm ci --no-audit --no-fund || npm install --no-audit --no-fund
echo "== dependencias Python"; python3 -m pip install --break-system-packages -q faster-whisper==1.2.1 numpy pillow scipy 2>/dev/null || python3 -m pip install -q faster-whisper==1.2.1 numpy pillow scipy
echo "== modelo Whisper"
if [ ! -f models/whisper-small-ct2/model.bin ] && [ -z "${WHISPER_MODEL:-}" ]; then
  mkdir -p models/whisper-small-ct2 /tmp/wm && ( cd /tmp/wm && for i in 0 1 2 3; do npm pack @skillninja/shortmovie-telop-model-p$i@1.0.0 -q >/dev/null; done && for f in *.tgz; do mkdir -p "${f%.tgz}" && tar xzf "$f" -C "${f%.tgz}"; done )
  cat /tmp/wm/*p0*/package/model.bin.part0 /tmp/wm/*p1*/package/model.bin.part1 /tmp/wm/*p2*/package/model.bin.part2 /tmp/wm/*p3*/package/model.bin.part3 > models/whisper-small-ct2/model.bin
  cp /tmp/wm/*p0*/package/{config.json,tokenizer.json,vocabulary.json,preprocessor_config.json} models/whisper-small-ct2/
  echo "ca732cb1379efc49417d028465f543d83a39de2c61f3027678de103dc404ce73  models/whisper-small-ct2/model.bin" | sha256sum -c -
fi
echo "== datos geográficos"; bash tools/fetch_data.sh
[ -f public/geo/countries50.json ] || python3 -I tools/00_prepare_data.py
[ -f public/tex/earth_8k.jpg ] || python3 -I tools/02_textures.py global
[ -f public/sfx/whoosh.wav ] || python3 -I tools/sfx_synth.py
mkdir -p public/flags && [ -d public/flags/4x3 ] || cp -r node_modules/flag-icons/flags/4x3 public/flags/
echo "BR=$(find /opt/pw-browsers ~/.cache/ms-playwright -name chrome-headless-shell -type f 2>/dev/null | grep -v as_downloaded | head -1)" 
echo "OK motor listo"
