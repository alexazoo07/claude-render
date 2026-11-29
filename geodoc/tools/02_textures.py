#!/usr/bin/env python3
"""Paso 2 — Texturas geográficas (satélite + relieve + batimetría), equirectangulares.

  python3 -I tools/02_textures.py global            -> public/tex/earth_8k.jpg (8192x4096) + earth_2k.jpg
  python3 -I tools/02_textures.py patch ID W S E N [PX]
                                                    -> public/patches/ID.jpg (parche de alta resolución)
  python3 -I tools/02_textures.py storyboard work/X/storyboard.json
                                                    -> todos los parches que pida el storyboard

Fuentes (todas de libre uso, ver docs/LICENCIAS.md):
  * Color: NASA Blue Marble (dominio público). Si hay internet completo y GIBS=1, se usan
    teselas NASA GIBS BlueMarble_NextGeneration (500 m/px); si no, data/tex/bluemarble_src.jpg.
  * Relieve y batimetría: Terrain Tiles de AWS Open Data (Mapzen terrarium, atribución en créditos).
  * Línea de costa: Natural Earth (dominio público).
La imagen resultante se colorea con la paleta de la skill: océano azul oscuro/petróleo según
profundidad, tierra con el color satelital y sombreado multidireccional realista.
"""
import io, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "cache"
TERR = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
GIBS = ("https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/BlueMarble_NextGeneration/default/"
        "500m/{z}/{y}/{x}.jpeg")

def fetch(url, path):
    path = Path(path)
    if path.exists() and path.stat().st_size > 0:
        return path.read_bytes()
    path.parent.mkdir(parents=True, exist_ok=True)
    for _ in range(3):
        try:
            b = urllib.request.urlopen(url, timeout=30).read()
            path.write_bytes(b); return b
        except Exception as e:
            err = e
    raise RuntimeError(f"{url}: {err}")

# ---------------- elevación (terrarium, Web Mercator) ----------------
def merc_y(lat, z):
    lat = np.clip(lat, -85.0511, 85.0511)
    s = np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))
    return (1 - s / np.pi) / 2 * (2 ** z) * 256

def elevation_grid(W, S, E, N, w, h, z):
    """Devuelve elevación (m) en una rejilla equirectangular w x h sobre el bbox."""
    n = 2 ** z
    x0, x1 = int(math.floor((W + 180) / 360 * n)), int(math.floor((E + 180) / 360 * n - 1e-9))
    y0, y1 = int(math.floor(merc_y(N, z) / 256)), int(math.floor(merc_y(S, z) / 256 - 1e-9))
    y0, y1 = max(0, y0), min(n - 1, y1)
    tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    def get(t):
        x, y = t
        b = fetch(TERR.format(z=z, x=x % n, y=y), CACHE / f"terrarium/{z}/{x % n}/{y}.png")
        a = np.asarray(Image.open(io.BytesIO(b)).convert("RGB"), dtype=np.float32)
        return t, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    mos = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    with ThreadPoolExecutor(16) as ex:
        for (x, y), e in ex.map(get, tiles):
            mos[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = e
    lon = W + (np.arange(w) + 0.5) / w * (E - W)
    lat = N - (np.arange(h) + 0.5) / h * (N - S)
    px = (lon + 180) / 360 * n * 256 - x0 * 256
    py = merc_y(lat, z) - y0 * 256
    return bilinear(mos, px[None, :].repeat(h, 0), py[:, None].repeat(w, 1))

def bilinear(img, x, y):
    x = np.clip(x - 0.5, 0, img.shape[1] - 1.001); y = np.clip(y - 0.5, 0, img.shape[0] - 1.001)
    x0, y0 = x.astype(int), y.astype(int); fx, fy = x - x0, y - y0
    if img.ndim == 3: fx, fy = fx[..., None], fy[..., None]
    a, b = img[y0, x0], img[y0, x0 + 1]; c, d = img[y0 + 1, x0], img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

# ---------------- color satelital ----------------
_BM = None
def bluemarble():
    global _BM
    if _BM is None:
        _BM = np.asarray(Image.open(ROOT / "data/tex/bluemarble_src.jpg").convert("RGB"), np.float32) / 255
    return _BM

S2 = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"

def s2_color(W, S, E, N, w, h):
    """Sentinel-2 cloudless 2016 (EOX, CC BY 4.0, ~10 m/px): teselas Web Mercator 256 px."""
    deg_px = (E - W) / w
    z = int(np.clip(math.ceil(math.log2(360 / (deg_px * 256))), 3, int(os.environ.get("S2_MAXZ", 13))))
    n = 2 ** z
    def tx(lon): return (lon + 180) / 360 * n
    def ty(lat):
        la = math.radians(max(-85.05, min(85.05, lat))); return (1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2 * n
    x0, x1 = int(tx(W)), int(tx(E - 1e-9)); y0, y1 = int(ty(N)), int(ty(S))
    mos = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.float32)
    def get(t):
        i, j, x, y = t
        try:
            b = fetch(S2.format(z=z, x=x % n, y=y), CACHE / f"s2/{z}/{x % n}/{y}.jpg")
            return i, j, np.asarray(Image.open(io.BytesIO(b)).convert("RGB"), np.float32) / 255
        except Exception as e:
            print("tesela S2 fallida", z, x, y, e); return i, j, None
    T = [(i, j, x, y) for i, x in enumerate(range(x0, x1 + 1)) for j, y in enumerate(range(y0, y1 + 1))]
    print(f"S2 z{z}: {len(T)} teselas", flush=True)
    with ThreadPoolExecutor(16) as ex:
        for i, j, a in ex.map(get, T):
            if a is not None: mos[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a
    lon = W + (np.arange(w) + 0.5) / w * (E - W); lat = N - (np.arange(h) + 0.5) / h * (N - S)
    px = (lon + 180) / 360 * n * 256 - x0 * 256
    py = np.array([ty(v) for v in lat]) * 256 - y0 * 256
    return bilinear(mos, px[None, :].repeat(h, 0), py[:, None].repeat(w, 1))

def color_grid(W, S, E, N, w, h):
    if os.environ.get("S2") == "1":
        return s2_color(W, S, E, N, w, h)
    if os.environ.get("GIBS") == "1":
        try: return gibs_color(W, S, E, N, w, h)
        except Exception as e: print("GIBS no disponible, uso Blue Marble local:", e)
    bm = bluemarble(); H, Wd = bm.shape[:2]
    lon = W + (np.arange(w) + 0.5) / w * (E - W); lat = N - (np.arange(h) + 0.5) / h * (N - S)
    px = (lon + 180) / 360 * Wd; py = (90 - lat) / 180 * H
    return bilinear(bm, px[None, :].repeat(h, 0), py[:, None].repeat(w, 1))

def gibs_color(W, S, E, N, w, h):
    # EPSG:4326 500m: nivel z tiene 2^(z+1) x 2^z teselas de 512 px (z=0..8)
    deg_px = (E - W) / w
    z = 0
    while z < 8 and 180 / (2 ** z * 512) > deg_px: z += 1
    tdeg = 180 / 2 ** z
    xs = range(int((W + 180) // tdeg), int((E + 180 - 1e-9) // tdeg) + 1)
    ys = range(int((90 - N) // tdeg), int((90 - S - 1e-9) // tdeg) + 1)
    mos = np.zeros((len(ys) * 512, len(xs) * 512, 3), np.float32)
    def get(t):
        i, j, x, y = t
        b = fetch(GIBS.format(z=z, x=x, y=y), CACHE / f"gibs/{z}/{x}/{y}.jpg")
        return i, j, np.asarray(Image.open(io.BytesIO(b)).convert("RGB"), np.float32) / 255
    T = [(i, j, x, y) for i, x in enumerate(xs) for j, y in enumerate(ys)]
    with ThreadPoolExecutor(12) as ex:
        for i, j, a in ex.map(get, T): mos[j * 512:(j + 1) * 512, i * 512:(i + 1) * 512] = a
    lon = W + (np.arange(w) + 0.5) / w * (E - W); lat = N - (np.arange(h) + 0.5) / h * (N - S)
    px = (lon + 180) / tdeg * 512 - xs[0] * 512; py = (90 - lat) / tdeg * 512 - ys[0] * 512
    return bilinear(mos, px[None, :].repeat(h, 0), py[:, None].repeat(w, 1))

# ---------------- máscara de tierra (Natural Earth) ----------------
_LAND = {}
def _land(hi):
    k = "ne_10m_land" if hi else "ne_50m_land"
    if k not in _LAND: _LAND[k] = json.loads((ROOT / f"data/ne/{k}.geojson").read_text())
    return _LAND[k]

def land_mask(W, S, E, N, w, h):
    hi = (E - W) < 60 and (ROOT / "data/ne/ne_10m_land.geojson").exists()
    gj = _land(hi)
    im = Image.new("L", (w * 2, h * 2), 0); d = ImageDraw.Draw(im)
    sx, sy = w * 2 / (E - W), h * 2 / (N - S)
    def ring(r): return [((x - W) * sx, (N - y) * sy) for x, y in r]
    for f in gj["features"]:
        g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for p in polys:
            d.polygon(ring(p[0]), fill=255)
            for hole in p[1:]: d.polygon(ring(hole), fill=0)
    lk = json.loads((ROOT / "data/ne/ne_10m_lakes.geojson").read_text())
    for f in lk["features"]:
        if (f["properties"].get("scalerank") or 9) > 6: continue
        g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for p in polys: d.polygon(ring(p[0]), fill=0)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(im, np.float32) / 255

# ---------------- composición ----------------
def hillshade(el, W, S, E, N, z=5):
    h, w = el.shape
    lat = N - (np.arange(h) + 0.5) / h * (N - S)
    dx = (E - W) / w * 111320 * np.cos(np.radians(lat))[:, None]
    dy = (N - S) / h * 110540
    gy, gx = np.gradient(np.maximum(el, 0))
    gx = gx / np.maximum(dx, 1); gy = gy / dy
    ex = float(os.environ.get("RELIEF_EXAG", "2.2")) * (1 + 0.45 * max(0, z - 5))   # más exageración al acercarse
    slope = np.arctan(ex * np.hypot(gx, gy)); asp = np.arctan2(-gy, gx)
    out = np.zeros_like(el)
    for az, wgt in ((315, .5), (270, .2), (0, .2), (225, .1)):   # sombreado multidireccional
        a = np.radians(360 - az + 90); alt = np.radians(42)
        out += wgt * (np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(a - asp))
    polar = np.clip((np.abs(lat) - 82) / 3, 0, 1)[:, None]          # terrarium no cubre >85°
    return np.clip(out, 0, 1) * (1 - polar) + 0.62 * polar

def smooth(x, k):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(x.astype(np.float32), k)

def compose(W, S, E, N, w, h, z):
    print(f"bbox {W},{S},{E},{N} -> {w}x{h}, terrarium z{z}", flush=True)
    el = elevation_grid(W, S, E, N, w, h, z)
    col = color_grid(W, S, E, N, w, h)
    land = land_mask(W, S, E, N, w, h)
    hs = hillshade(el, W, S, E, N, z)
    ao = np.clip(1 + (el - smooth(el, 6)) / 900, 0.75, 1.12)          # oclusión ambiental simulada
    # tierra: color satelital con contraste y saturación moderados + relieve
    g = col.mean(-1, keepdims=True)
    if os.environ.get("S2") == "1": c = np.clip(g + (col - g) * 1.08, 0, 1); c = np.clip((c - 0.02) * 1.15, 0, 1) ** 0.92
    else: c = np.clip(g + (col - g) * 1.18, 0, 1); c = np.clip((c - 0.04) * 1.12, 0, 1)
    shade = ((0.62 + 0.6 * hs) if os.environ.get("S2") == "1" else (0.42 + 0.95 * hs))[..., None] * ao[..., None]
    landc = np.clip(c * shade, 0, 1)
    if z >= 7 and os.environ.get("S2") != "1":
        # detalle procedural sutil (textura de suelo) para que los primeros planos no se vean lisos
        rng = np.random.default_rng(7)
        nz = sum(smooth(rng.standard_normal(el.shape).astype(np.float32), s_) * a_ for s_, a_ in ((1.2, .5), (3, .35), (8, .25)))
        nz = nz / (np.abs(nz).max() + 1e-6)
        landc = np.clip(landc * (1 + 0.07 * nz[..., None]), 0, 1)
        # realce de la variación de color a pequeña escala ligada al relieve (detalle verosímil)
        landc = np.clip(landc + (landc - np.stack([smooth(landc[..., i], 4) for i in range(3)], -1)) * 0.6, 0, 1)
    # océano: azul oscuro / petróleo por profundidad + algo de textura satelital
    depth = np.where(land < 0.5, np.clip(-el, 60, 6000), np.clip(-el, 0, 6000))   # lagos: agua somera
    t = np.clip(depth / 3800, 0, 1) ** 0.6
    shallow, mid, deep = np.array([.10, .25, .30]), np.array([.035, .10, .16]), np.array([.012, .035, .07])
    oc = np.where((t < .25)[..., None], shallow + (mid - shallow) * (t / .25)[..., None],
                  mid + (deep - mid) * ((t - .25) / .75)[..., None])
    oc = oc * (0.85 + 0.3 * hs[..., None] * 0.5) + col * 0.10
    m = land[..., None]
    rgb = landc * m + oc * (1 - m)
    return Image.fromarray((np.clip(rgb, 0, 1) ** (1 / 1.0) * 255).astype(np.uint8))

def compose_banded(W, S, E, N, w, h, z, band=512, pad=16):
    """Compone por franjas horizontales para no agotar la memoria (8k = 8192x4096)."""
    out = Image.new("RGB", (w, h))
    dlat = (N - S) / h
    for r0 in range(0, h, band):
        r1 = min(h, r0 + band); a0, a1 = max(0, r0 - pad), min(h, r1 + pad)
        n_, s_ = N - a0 * dlat, N - a1 * dlat
        im = compose(W, s_, E, n_, w, a1 - a0, z)
        out.paste(im.crop((0, r0 - a0, w, r0 - a0 + (r1 - r0))), (0, r0))
    return out

def build_global():
    out = ROOT / "public/tex"; out.mkdir(parents=True, exist_ok=True)
    W, S, E, N = -180, -90, 180, 90
    w, h = int(os.environ.get("GLOBAL_W", 8192)), int(os.environ.get("GLOBAL_W", 8192)) // 2
    im = compose_banded(W, S, E, N, w, h, 5)
    im.save(out / "earth_8k.jpg", quality=92)
    im.resize((2048, 1024), Image.LANCZOS).save(out / "earth_2k.jpg", quality=90)
    print("OK global")

def build_patch(pid, W, S, E, N, px=4096):
    out = ROOT / "public/patches"; out.mkdir(parents=True, exist_ok=True)
    asp = (E - W) / (N - S)
    w, h = (px, max(256, int(px / asp))) if asp >= 1 else (max(256, int(px * asp)), px)
    deg_px = (E - W) / w
    z = int(np.clip(round(math.log2(360 / (deg_px * 256))), 3, 11))
    compose_banded(W, S, E, N, w, h, z).save(out / f"{pid}.jpg", quality=92)
    meta = out / "patches.json"
    d = json.loads(meta.read_text()) if meta.exists() else {}
    d[pid] = {"bbox": [W, S, E, N], "w": w, "h": h, "src": "s2" if os.environ.get("S2") == "1" else "bluemarble"}
    meta.write_text(json.dumps(d, indent=1))
    print("OK patch", pid, w, h)

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    if a[0] == "global": build_global()
    elif a[0] == "patch": build_patch(a[1], *map(float, a[2:6]), *( [int(a[6])] if len(a) > 6 else []))
    elif a[0] == "storyboard":
        sb = json.loads(Path(a[1]).read_text())
        for p in sb.get("patches", []):
            build_patch(p["id"], *p["bbox"], p.get("px", 4096))
