"""geometria pal video: paises en coords mercator (unidades = grados), versiones simplificadas,
y la rejilla de hexagonos dentro de españa (peninsula + baleares)"""
import json, pickle, math, numpy as np
from shapely.geometry import shape, Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely.prepared import prep
D = '/home/claude/peru/data/'
def merc(lon, lat):
    lat = np.clip(lat, -85, 85)
    return np.asarray(lon, float), np.degrees(np.log(np.tan(np.pi / 4 + np.radians(lat) / 2)))
def load(p):
    out = {}
    for f in json.load(open(p))['features']:
        pr = f['properties']; a3 = pr['ADM0_A3']
        g = shape(f['geometry']); ps = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
        out.setdefault(a3, []).extend(ps)
    return out
g10 = load(D + 'adm0_10m.geojson'); g50 = load(D + 'adm0_50m.geojson')
MERGE = {'SOL': 'SOM', 'CYN': 'CYP', 'KAB': 'KAZ', 'SAH': None}
for a, b in MERGE.items():
    if b and a in g10: g10[b] = g10.get(b, []) + g10.pop(a)
    if b and a in g50: g50[b] = g50.get(b, []) + g50.pop(a)
C = json.load(open(D + 'countries0.json'))
TOL = [0.004, 0.01, 0.025, 0.06, 0.15]   # en grados mercator
def prj(P):
    def r(cs):
        c = np.asarray(cs, float); x, y = merc(c[:, 0], c[:, 1]); return np.stack([x, y], 1)
    return Polygon(r(P.exterior.coords), [r(i.coords) for i in P.interiors]).buffer(0)
def rings(geom, t):
    out = []
    gs = geom.simplify(t, preserve_topology=True)
    for p in (gs.geoms if hasattr(gs, 'geoms') else [gs]):
        if p.is_empty or p.area < t * t * 0.3: continue
        out.append([np.asarray(p.exterior.coords, np.float32)] + [np.asarray(i.coords, np.float32) for i in p.interiors])
    return out
geo = {}
for c in C:
    a3 = c['iso']; src = g10.get(a3) or g50.get(a3)
    if not src: print('sin geom', a3); continue
    ll = unary_union([p.buffer(0) for p in src])           # lon/lat
    lls = list(ll.geoms) if hasattr(ll, 'geoms') else [ll]
    main = max(lls, key=lambda q: q.area)
    # grupo principal pa la version "a escala real": pedazos cerca del principal
    R = max(main.bounds[2] - main.bounds[0], main.bounds[3] - main.bounds[1])
    grp = unary_union([q for q in lls if q.distance(main) < max(1.5, 0.6 * R) and q.area > main.area * 0.0005] or [main])
    if a3 == 'FRA': grp = unary_union([q for q in lls if -6 < q.centroid.x < 10 and 41 < q.centroid.y < 52])
    if a3 == 'PRT': grp = main
    if a3 == 'NLD': grp = unary_union([q for q in lls if q.centroid.y > 50])
    if a3 in ('NZL',): grp = unary_union([q for q in lls if q.centroid.x > 160 and q.centroid.y < -33])
    if a3 == 'USA': grp = unary_union([q for q in lls if q.centroid.x > -128 and q.centroid.y < 50])
    if a3 == 'RUS': grp = unary_union([q for q in lls if q.centroid.x > 25])
    if a3 == 'CHL': grp = unary_union([q for q in lls if q.centroid.x > -77])
    if a3 == 'ECU': grp = unary_union([q for q in lls if q.centroid.x > -82])
    if a3 == 'KIR': grp = unary_union([q for q in lls if q.centroid.x > 160 and abs(q.centroid.y) < 5])
    # forma local de area real (sinusoidal centrada en el pais) en "grados" del ecuador
    cx, cy = grp.centroid.x, grp.centroid.y
    def loc(P):
        def r(cs):
            q = np.asarray(cs, float); return np.stack([(q[:, 0] - cx) * np.cos(np.radians(q[:, 1])), (q[:, 1] - cy)], 1)
        return Polygon(r(P.exterior.coords), [r(i.coords) for i in P.interiors]).buffer(0)
    gp = list(grp.geoms) if hasattr(grp, 'geoms') else [grp]
    lg = unary_union([loc(p) for p in gp])
    mg = unary_union([prj(p) for p in lls])
    geo[a3] = {'map': {t: rings(mg, t) for t in TOL}, 'mbox': np.array(mg.bounds),
               'loc': {t: rings(lg, t) for t in TOL}, 'lbox': np.array(lg.bounds), 'lcen': (cx, cy),
               'mcen': tuple(np.array(merc(cx, cy)).tolist()), 'locarea': lg.area}
# todo lo demas (territorios, groenlandia...) solo pal mapa de fondo
extra = {}
for a3, src in g50.items():
    if a3 in geo: continue
    mg = unary_union([prj(p.buffer(0)) for p in src])
    extra[a3] = {'map': {t: rings(mg, t) for t in TOL}, 'mbox': np.array(mg.bounds)}
# peru anfitrion: el poligono grande (sin islotes)
pe = max([p.buffer(0) for p in g10['PER']], key=lambda q: q.area)
es = prj(pe).simplify(0.006)
print('host bounds', es.bounds, len(g10['PER']))
pickle.dump({'geo': geo, 'extra': extra, 'host': es}, open(D + 'geo_cabe.pkl', 'wb'))
print(len(geo), len(extra))
