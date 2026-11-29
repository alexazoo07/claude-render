#!/usr/bin/env python3
"""Utilidades geográficas para escribir storyboards con datos reales (no a ojo).

  python3 -I tools/geo_helpers.py coast LON1 LAT1 LON2 LAT2 [--step 0.05]
      -> tramo de costa real (Natural Earth 10m) entre dos puntos, como lista [[lon,lat],...]
  python3 -I tools/geo_helpers.py find "texto"      -> busca en el gazetteer (países, ciudades, ríos, regiones)
  python3 -I tools/geo_helpers.py country ISO3     -> centro, bbox, nombre ES, iso2 y altitud de encuadre
  python3 -I tools/geo_helpers.py fit W S E N [pitch] -> cámara {lon,lat,alt,pitch} que encuadra el bbox
  python3 -I tools/geo_helpers.py area ISO3 [ISO3...] -> superficie geodésica (km²) para comparaciones honestas
  python3 -I tools/geo_helpers.py dist LON1 LAT1 LON2 LAT2 -> distancia ortodrómica (km)
"""
import json, math, sys, unicodedata, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOV = 34
def norm(s): return re.sub(r"[^a-z0-9 ]+", " ", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()).strip()

def hav(a, b):
    lo1, la1, lo2, la2 = map(math.radians, (*a, *b))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * math.asin(min(1, math.sqrt(h)))

def fit(W, S, E, N, pitch=30):
    mid = (S + N) / 2
    wk = abs(E - W) * 111.32 * math.cos(math.radians(mid)); hk = abs(N - S) * 110.57
    need = max(hk, wk / (16 / 9)) * 1.25
    return {"lon": round((W + E) / 2, 3), "lat": round(mid, 3), "alt": round(need / (2 * math.tan(math.radians(FOV / 2)))), "pitch": pitch, "bearing": 0}

def coast(a, b, step=0.05):
    land = json.loads((ROOT / "data/ne/ne_10m_land.geojson").read_text())
    best = None
    for f in land["features"]:
        g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for p in polys:
            ring = p[0]
            ia = min(range(len(ring)), key=lambda i: hav(ring[i], a)); ib = min(range(len(ring)), key=lambda i: hav(ring[i], b))
            d = hav(ring[ia], a) + hav(ring[ib], b)
            if best is None or d < best[0]: best = (d, ring, ia, ib)
    _, ring, ia, ib = best
    n = len(ring) - 1
    fwd = [ring[(ia + k) % n] for k in range(((ib - ia) % n) + 1)]
    bwd = [ring[(ia - k) % n] for k in range(((ia - ib) % n) + 1)]
    seg = min((fwd, bwd), key=lambda s: sum(hav(s[i], s[i + 1]) for i in range(len(s) - 1)))
    out = [seg[0]]
    for q in seg[1:]:
        if hav(out[-1], q) >= step * 111: out.append(q)
    out.append(seg[-1])
    return [[round(x, 3), round(y, 3)] for x, y in out]

def ring_area(r):
    # área geodésica aproximada (fórmula esférica de Chamberlain-Duquette)
    A = 0
    for i in range(len(r) - 1):
        lo1, la1 = map(math.radians, r[i]); lo2, la2 = map(math.radians, r[i + 1])
        A += (lo2 - lo1) * (2 + math.sin(la1) + math.sin(la2))
    return abs(A * 6371.0088 ** 2 / 2)

def main(a):
    cmd = a[0]
    if cmd == "coast":
        step = float(a[a.index("--step") + 1]) if "--step" in a else 0.05
        print(json.dumps(coast((float(a[1]), float(a[2])), (float(a[3]), float(a[4])), step)))
    elif cmd == "find":
        q = norm(a[1]); g = json.loads((ROOT / "data/gazetteer.json").read_text())
        for x in [x for x in g if q in x["key"]][:25]: print(x)
    elif cmd == "country":
        c = json.loads((ROOT / "public/geo/countries50.json").read_text())[a[1]]
        print(json.dumps({k: c[k] for k in ("n", "en", "iso2", "c", "b")}, ensure_ascii=False), fit(*c["b"]))
    elif cmd == "fit":
        print(json.dumps(fit(*map(float, a[1:5]), float(a[5]) if len(a) > 5 else 30)))
    elif cmd == "area":
        c = json.loads((ROOT / "public/geo/countries10.json").read_text())
        for k in a[1:]:
            g = c[k]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
            tot = sum(ring_area(p[0]) - sum(ring_area(h) for h in p[1:]) for p in polys)
            print(k, f"{tot:,.0f} km²")
    elif cmd == "dist":
        print(f"{hav((float(a[1]), float(a[2])), (float(a[3]), float(a[4]))):,.0f} km")

if __name__ == "__main__":
    main(sys.argv[1:])
