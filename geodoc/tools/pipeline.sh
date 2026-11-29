#!/usr/bin/env bash
# Primera fase automática: audio -> transcripción -> análisis -> borrador de storyboard.
#   bash tools/pipeline.sh ruta/narracion.mp3 nombre-proyecto "Título del vídeo" [60|30]
# Después Claude revisa/reescribe public/work/<proyecto>/storyboard.json y continúa con:
#   06_patches.py -> assets (discover/fetch) -> 05_validate.py -> 07_mix.py -> bundle -> 08_render.py
set -euo pipefail
cd "$(dirname "$0")/.."
AUDIO="$1"; P="$2"; TITLE="${3:-$2}"; FPS="${4:-60}"
W=public/work/$P; mkdir -p "$W"
python3 -I tools/01_transcribe.py "$AUDIO" "$W"
python3 -I tools/03_analyze.py "$W"
python3 -I tools/04_storyboard.py "$W" --fps "$FPS" --title "$TITLE"
[ -f "$W/storyboard.json" ] || cp "$W/storyboard.draft.json" "$W/storyboard.json"
echo "Listo: revisa $W/storyboard.json (borrador en storyboard.draft.json)"
