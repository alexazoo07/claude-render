#!/usr/bin/env python3
"""Descarga logos de Wikipedia/Wikimedia Commons (miniaturas PNG de 900 px).
  python3 -I tools/cloud/wikilogos.py <json {clave: "Archivo.svg"} relativo a geodoc/> <carpeta en public/voices/>"""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
files = json.load(open(ROOT / sys.argv[1])); out = ROOT / "public/voices" / sys.argv[2]; out.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "QueTieneLogoFetcher/1.0 (https://github.com/alexazoo07/claude-render)"}
def get(u):
    for k in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e:
            print("  reintento", k, e); time.sleep(2 + 3 * k)
    raise RuntimeError(u)
bad = []
for key, fn in files.items():
    url = None
    for host in ["en.wikipedia.org", "commons.wikimedia.org", "nl.wikipedia.org", "fr.wikipedia.org"]:
        q = f"https://{host}/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url&iiurlwidth=900&titles=" + urllib.parse.quote("File:" + fn)
        p = list(json.loads(get(q))["query"]["pages"].values())[0]
        if "imageinfo" in p:
            url = p["imageinfo"][0].get("thumburl") or p["imageinfo"][0]["url"]; break
    if not url: bad.append(key); print("NO", key, fn); continue
    data = get(url); ext = ".jpg" if url.lower().endswith((".jpg", ".jpeg")) else ".png"
    (out / (key + ext)).write_bytes(data); print("ok", key, len(data)); time.sleep(0.5)
print("fallan:", bad)
