"""Decodifica los JSON de logos (data-URLs) a logos/<clave>.png: RGBA, recortado, y marca 'dark' si el logo es claro.
  python3 -I prep_logos.py logos_marcas.json logos_extra.json"""
import base64, io, json, sys, os
import numpy as np
from PIL import Image
OUT = '/home/claude/mb/logos/'
os.makedirs(OUT, exist_ok=True)
meta = {}
for p in sys.argv[1:]:
    for k, url in json.load(open(p)).items():
        raw = base64.b64decode(url.split(',', 1)[1])
        im = Image.open(io.BytesIO(raw))
        if im.mode == 'CMYK': im = im.convert('RGB')
        im = im.convert('RGBA'); a = np.asarray(im).astype(np.float32)
        rgb, al = a[..., :3], a[..., 3]
        if al.min() > 250:     # sin transparencia: el fondo (color de las esquinas) se vuelve transparente
            corners = np.array([rgb[0, 0], rgb[0, -1], rgb[-1, 0], rgb[-1, -1]]); bg = np.median(corners, 0)
            d = np.abs(rgb - bg).max(-1)
            if np.abs(corners - bg).max() < 24 and bg.min() > 225:
                al = np.clip((d - 18) / 30, 0, 1) * 255
                a[..., 3] = al
        im = Image.fromarray(a.astype(np.uint8), 'RGBA')
        bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
        if bb: im = im.crop(bb)
        a = np.asarray(im).astype(np.float32); m = a[..., 3] > 128
        lum = (a[..., :3] @ [0.299, 0.587, 0.114])[m] if m.any() else np.array([0])
        dark = bool(np.mean(lum > 225) > 0.6)     # logo casi todo blanco -> tarjeta oscura
        h = 300
        if im.height > h: im = im.resize((max(1, int(im.width * h / im.height)), h), Image.LANCZOS)
        im.save(OUT + k + '.png'); meta[k] = {'dark': dark, 'w': im.width, 'h': im.height}
json.dump(meta, open(OUT + 'meta.json', 'w'), indent=0)
print(len(meta), 'logos;', 'oscuros:', [k for k, v in meta.items() if v['dark']])
