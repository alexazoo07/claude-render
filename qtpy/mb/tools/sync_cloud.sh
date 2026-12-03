#!/bin/bash
# copia al repositorio lo que necesita el render en la nube (rama gcd-qt, carpeta qtpy/)
set -e
R=/home/claude/claude-render/qtpy
mkdir -p $R/qt/tools $R/qt/data $R/mb/tools $R/mb/data $R/mb/run $R/mb/logos
cp /home/claude/qt/tools/ee.py /home/claude/qt/tools/build_map.py $R/qt/tools/
cp /home/claude/qt/data/geo.pkl /home/claude/qt/data/Fredoka.ttf $R/qt/data/
rm -rf $R/qt/data/flags && cp -r /home/claude/qt/data/flags $R/qt/data/flags
cp /home/claude/mb/tools/render_mb.py /home/claude/mb/tools/brands.py $R/mb/tools/
cp /home/claude/mb/data/countries.json /home/claude/mb/data/script.json $R/mb/data/
cp /home/claude/mb/out/timeline.json $R/mb/run/
ffmpeg -v error -y -i /home/claude/mb/out/voice.wav -c:a flac $R/mb/run/voice.flac
ffmpeg -v error -y -i /home/claude/mb/out/audio.wav -c:a aac -b:a 256k $R/mb/run/audio.m4a
rm -rf $R/mb/logos && cp -r /home/claude/mb/logos $R/mb/logos
du -sh $R
