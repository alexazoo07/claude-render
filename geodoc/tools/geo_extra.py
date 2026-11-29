#!/usr/bin/env python3
"""Datos geográficos adicionales por país.

  python3 -I tools/geo_extra.py admin1 MEX      -> public/geo/admin1_MEX.json   (estados/provincias Natural Earth 10m)
  python3 -I tools/geo_extra.py eez MEX [VEC1,VEC2,...]
      -> public/geo/eez_MEX.json  ZEE APROXIMADA: mar a ≤ 200 millas náuticas (370,4 km) de la costa del país y más cerca
         de él que de sus vecinos (línea equidistante). No es la delimitación legal (ver Marine Regions / VLIZ para la oficial);
         sirve para visualizar órdenes de magnitud y se rotula como "aprox.". Imprime el área geodésica resultante.
"""
import json, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent

def admin1(iso):
    g = json.loads((ROOT / "data/ne/ne_10m_admin_1_states_provinces.geojson").read_text())
    out = {}
    for f in g["features"]:
        p = f["properties"]
        if p.get("adm0_a3") != iso or not p.get("name"): continue
        out[p["name"]] = {"g": f["geometry"], "en": p.get("name_en") or p["name"], "c": [p.get("longitude"), p.get("latitude")]}
    (ROOT / f"public/geo/admin1_{iso}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(len(out), "regiones:", ", ".join(sorted(out)))

def eez(iso, neighbors):
    from shapely.geometry import shape, mapping
    from shapely.ops import unary_union, transform
    import pyproj
    import matplotlib; matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    c10 = json.loads((ROOT / "public/geo/countries10.json").read_text())
    land = unary_union([shape(f["geometry"]) for f in json.loads((ROOT / "data/ne/ne_10m_land.geojson").read_text())["features"]])
    me = shape(c10[iso]).buffer(0)
    lon0, lat0 = me.centroid.x, me.centroid.y
    aeqd = pyproj.Proj(proj="aeqd", lon_0=lon0, lat_0=lat0, datum="WGS84")
    fwd = pyproj.Transformer.from_proj("EPSG:4326", aeqd, always_xy=True).transform
    inv = pyproj.Transformer.from_proj(aeqd, "EPSG:4326", always_xy=True).transform
    meP = transform(fwd, me.simplify(0.02))
    nb = {k: transform(fwd, shape(c10[k]).buffer(0).simplify(0.02)) for k in neighbors if k in c10}
    zone = meP.buffer(370400)
    minx, miny, maxx, maxy = zone.bounds; step = 8000
    xs = np.arange(minx, maxx, step); ys = np.arange(miny, maxy, step)
    from shapely import points, distance
    X, Y = np.meshgrid(xs, ys); P = points(X.ravel(), Y.ravel())
    dme = distance(P, meP.boundary)
    inside = np.zeros_like(dme, bool) | (distance(P, meP) == 0)
    ok = (dme <= 370400) & ~inside
    for g in nb.values(): ok &= dme < distance(P, g)
    landP = transform(fwd, land.intersection(transform(inv, zone).buffer(1)))
    ok &= distance(P, landP) > 0
    M = ok.reshape(X.shape).astype(float)
    cs = plt.contour(xs, ys, M, levels=[0.5])
    from shapely.geometry import Polygon
    polys = [Polygon(p).buffer(0) for seg in cs.allsegs[0] for p in [seg] if len(seg) > 3]
    sea = unary_union(polys).buffer(step).buffer(-step).difference(landP).simplify(4000)
    area = sea.area / 1e6
    geo = transform(inv, sea)
    (ROOT / f"public/geo/eez_{iso}.json").write_text(json.dumps({"area_km2_aprox": round(area), "g": mapping(geo)}, separators=(",", ":")))
    print(f"ZEE aproximada {iso}: {area:,.0f} km² (aprox.)")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "admin1": admin1(a[1])
    elif a[0] == "eez": eez(a[1], (a[2].split(",") if len(a) > 2 else []))
