#!/usr/bin/env python3
"""Descarga URLs (lista en un JSON [{url, path}]) a geodoc/<path>. Uso: fetch_urls.py <lista.json>"""
import json, sys, time, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
for it in json.load(open(ROOT / sys.argv[1])):
    p = ROOT / it['path']; p.parent.mkdir(parents=True, exist_ok=True)
    try:
        b = urllib.request.urlopen(urllib.request.Request(it['url'], headers={'User-Agent': 'geodoc-bot/1.0 (educational video)'}), timeout=60).read()
        p.write_bytes(b); print('OK', it['url'], len(b))
    except Exception as e: print('fallo', it['url'], e)
    time.sleep(0.5)
