#!/usr/bin/env python3
"""Descarga (en GitHub Actions, con internet completo) música de fondo gratuita para documentales.

  python3 -I tools/cloud/get_music.py

Fuente: Kevin MacLeod (incompetech.com), licencia Creative Commons BY 4.0 (uso comercial y en YouTube
permitido citando: "Music by Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0").
Guarda public/music/<slug>.mp3 y public/music/music_manifest.json (título, url, licencia, bytes).
"""
import json, re, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/music"; OUT.mkdir(parents=True, exist_ok=True)
TITLES = [  # tono documental / explicativo: ambiental, épico suave, curiosidad
    "Floating Cities", "Ascending the Vale", "Inspired", "Dreams Become Real", "Long Road Ahead B",
    "Ever Mindful", "Spacial Winds", "Clean Soul", "Wholesome", "Heartwarming", "Sovereign",
    "Lightless Dawn", "Infados", "Clear Air", "Arcadia", "Majestic Hills", "Pride", "Vibing Over Venus",
    "Readers Do You Read", "Investigations", "Hidden Agenda", "Enchanted Journey", "Fearless First",
    "Healing", "Discovery Hit", "Frost Waltz", "The Descent", "Volatile Reaction", "Phantom from Space",
    "Rising Game", "Hero Theme", "Prelude and Action", "Tempting Secrets", "Stay the Course",
]
BASE = "https://incompetech.com/music/royalty-free/mp3-royaltyfree/{}.mp3"
man = []
for t in TITLES:
    url = BASE.format(urllib.parse.quote(t))
    slug = re.sub(r"[^a-z0-9]+", "_", t.lower()).strip("_")
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 geodoc"})
        b = urllib.request.urlopen(req, timeout=60).read()
        if len(b) < 200_000 or b[:3] not in (b"ID3", b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
            print("no válido", t, len(b)); continue
        (OUT / f"{slug}.mp3").write_bytes(b)
        man.append({"title": t, "slug": slug, "url": url, "author": "Kevin MacLeod", "site": "incompetech.com",
                    "license": "CC BY 4.0", "bytes": len(b),
                    "credit": f'"{t}" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/'})
        print("OK", t, len(b))
    except Exception as e:
        print("fallo", t, e)
    time.sleep(1.0)
(OUT / "music_manifest.json").write_text(json.dumps(man, indent=1, ensure_ascii=False))
print(len(man), "pistas")
