#!/usr/bin/env python3
"""Paso 0 (una sola vez por instalación) — Prepara datos geográficos compactos.

Entradas: data/ne/*.geojson (Natural Earth, dominio público; descarga con tools/fetch_data.sh)
Salidas:
  public/geo/countries50.json   ISO3 -> {n: nombre ES, en, c: [lon,lat] centro, b: bbox, g: geometría 50m}
  public/geo/countries10.json   ISO3 -> geometría 10m (primeros planos)
  public/geo/rivers.json        ríos (nombre ES/EN, escala, líneas 10m)
  public/geo/regions.json       desiertos, cordilleras, mesetas... (polígonos 10m)
  public/geo/marine.json        mares, golfos, corrientes con nombre
  data/gazetteer.json           índice para detectar lugares en la narración
"""
import json, re, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NE = ROOT / "data/ne"; OUT = ROOT / "public/geo"; OUT.mkdir(parents=True, exist_ok=True)

def load(n): return json.loads((NE / f"{n}.geojson").read_text())
def rnd(g, k=3):
    if isinstance(g, (int, float)): return round(g, k)
    return [rnd(x, k) for x in g]
def norm(s):
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9 ]+", " ", s).strip()

def iso(p):
    for k in ("ISO_A3", "ADM0_A3", "ISO_A3_EH", "SOV_A3"):
        v = p.get(k)
        if v and v != "-99": return v
    return None

def bbox(geom):
    xs, ys = [], []
    def walk(c):
        if isinstance(c[0], (int, float)): xs.append(c[0]); ys.append(c[1])
        else:
            for x in c: walk(x)
    walk(geom["coordinates"])
    return [round(min(xs), 3), round(min(ys), 3), round(max(xs), 3), round(max(ys), 3)]

gaz = []
c50 = {}
for f in load("ne_50m_admin_0_countries")["features"]:
    p = f["properties"]; k = p.get("ADM0_A3") or iso(p)
    if p.get("ISO_A3") not in (None, "-99"): k = p["ISO_A3"]
    c50[k] = {"n": p.get("NAME_ES") or p["NAME"], "en": p["NAME"], "iso2": (p.get("ISO_A2_EH") or p.get("ISO_A2") or "").lower(),
              "c": [round(p.get("LABEL_X") or 0, 3), round(p.get("LABEL_Y") or 0, 3)], "b": bbox(f["geometry"]),
              "pop": p.get("POP_EST"), "g": {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"], 3)}}
    for nm in {p.get("NAME_ES"), p.get("NAME"), p.get("NAME_LONG"), p.get("FORMAL_ES"), p.get("ADMIN")}:
        if nm: gaz.append({"name": nm, "key": norm(nm), "kind": "country", "id": k, "lon": c50[k]["c"][0], "lat": c50[k]["c"][1]})
(OUT / "countries50.json").write_text(json.dumps(c50, ensure_ascii=False, separators=(",", ":")))

c10 = {}
for f in load("ne_10m_admin_0_countries")["features"]:
    p = f["properties"]; k = p["ISO_A3"] if p.get("ISO_A3") not in (None, "-99") else p.get("ADM0_A3")
    c10[k] = {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"], 3)}
(OUT / "countries10.json").write_text(json.dumps(c10, separators=(",", ":")))

rv = []
for f in load("ne_10m_rivers_lake_centerlines")["features"]:
    p = f["properties"]
    if not p.get("name") or (p.get("scalerank") or 10) > 9 or not f["geometry"]: continue
    nm_es = p.get("name_es") or p["name"]
    rv.append({"n": nm_es, "en": p["name"], "r": p.get("scalerank"), "g": rnd(f["geometry"]["coordinates"], 3), "t": f["geometry"]["type"]})
    gaz.append({"name": nm_es, "key": norm(nm_es), "kind": "river", "id": p["name"]})
    gaz.append({"name": p["name"], "key": norm(p["name"]), "kind": "river", "id": p["name"]})
(OUT / "rivers.json").write_text(json.dumps(rv, ensure_ascii=False, separators=(",", ":")))

rg = []
for f in load("ne_10m_geography_regions_polys")["features"]:
    p = {k.lower(): v for k, v in f["properties"].items()}
    nm = p.get("name_es") or p.get("name")
    en = p.get("name")
    if not en: continue
    rg.append({"n": nm, "en": en, "f": (p.get("featurecla") or "").lower(), "b": bbox(f["geometry"]),
               "g": {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"], 3)}})
    b = rg[-1]["b"]
    for x in {nm, en}:
        gaz.append({"name": x, "key": norm(x), "kind": "region:" + rg[-1]["f"], "id": en, "lon": (b[0] + b[2]) / 2, "lat": (b[1] + b[3]) / 2})
(OUT / "regions.json").write_text(json.dumps(rg, ensure_ascii=False, separators=(",", ":")))

mr = []
for f in load("ne_10m_geography_marine_polys")["features"]:
    p = f["properties"]; en = p.get("name") or p.get("NAME")
    if not en: continue
    nm = p.get("name_es") or p.get("NAME_ES") or en
    b = bbox(f["geometry"]); mr.append({"n": nm, "en": en, "f": (p.get("featurecla") or "").lower(), "b": b})
    for x in {nm, en}:
        gaz.append({"name": x, "key": norm(x), "kind": "marine", "id": en, "lon": (b[0] + b[2]) / 2, "lat": (b[1] + b[3]) / 2})
(OUT / "marine.json").write_text(json.dumps(mr, ensure_ascii=False, separators=(",", ":")))

for f in load("ne_10m_geography_regions_points")["features"]:
    p = f["properties"]; en = p.get("name") or p.get("NAME")
    if not en: continue
    nm = p.get("name_es") or p.get("NAME_ES") or en; x, y = f["geometry"]["coordinates"]
    for n in {nm, en}:
        gaz.append({"name": n, "key": norm(n), "kind": "point:" + (p.get("featurecla") or "").lower(), "id": en, "lon": x, "lat": y})

for f in load("ne_10m_populated_places")["features"]:
    p = {k.lower(): v for k, v in f["properties"].items()}
    if (p.get("scalerank") or 10) > 8 and (p.get("pop_max") or 0) < 150000: continue
    x, y = f["geometry"]["coordinates"]
    names = {p.get("name"), p.get("nameascii"), p.get("name_es") or None}
    for n in names:
        if n: gaz.append({"name": n, "key": norm(n), "kind": "city", "id": p.get("name"), "lon": round(x, 4), "lat": round(y, 4),
                          "pop": p.get("pop_max"), "country": p.get("adm0_a3")})

# alias en español habituales que Natural Earth no trae
EXTRA = json.loads((ROOT / "data/aliases_es.json").read_text()) if (ROOT / "data/aliases_es.json").exists() else []
for e in EXTRA: e["key"] = norm(e["name"]); gaz.append(e)
gaz = [g for g in gaz if len(g["key"]) >= 3]
(ROOT / "data/gazetteer.json").write_text(json.dumps(gaz, ensure_ascii=False))
print(f"países {len(c50)}, ríos {len(rv)}, regiones {len(rg)}, mares {len(mr)}, gazetteer {len(gaz)}")
