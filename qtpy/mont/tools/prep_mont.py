"""geometria de paises (NE 50m) -> data/geo_mont.pkl: anillos lon/lat por pais + altura + bandera"""
import json, pickle, numpy as np
from shapely.geometry import shape
H = {}
for l in open('/home/claude/mont/data/heights.tsv', encoding='utf8'):
    a = l.rstrip('\n').split('\t'); H[a[0]] = (a[1], int(a[2]))
g = json.load(open('/home/claude/cabe/data/adm0_10m.geojson'))
out = {}; miss = []
for f in g['features']:
    p = f['properties']; a3 = p['ADM0_A3']
    s0 = shape(f['geometry'])
    def rings_of(tol, minarea):
        s = s0.simplify(tol, preserve_topology=True)
        polys = list(s.geoms) if s.geom_type == 'MultiPolygon' else [s]
        out_ = []
        for q in polys:
            if q.is_empty or q.area < minarea: continue
            r = np.array(q.exterior.coords)[:, :2]
            if len(r) >= 4: out_.append(r.astype(np.float32))
        if a3 == 'ATA': out_ = [r for r in out_ if r[:, 1].max() > -89.0]
        return out_
    rings = rings_of(0.035 if a3 in ('ATA', 'RUS', 'CAN', 'GRL') else 0.025, 0.002)   # globo lejos
    fine = rings_of(0.006, 0.0004)                                                       # de cerca
    polys = list(s0.geoms) if s0.geom_type == 'MultiPolygon' else [s0]
    s = s0
    nm = H.get(p['ADMIN'])
    if nm is None: miss.append(p['ADMIN'])
    rp = s.representative_point()
    big = max(polys, key=lambda q: q.area)
    bp = big.representative_point()
    out[a3] = {'rings': rings, 'fine': fine, 'iso2': p['ISO_A2_EH'].lower(), 'es': p['NAME_ES'], 'en': p['ADMIN'], 'type': p['TYPE'],
               'peak': nm[0] if nm else '', 'm': nm[1] if nm else 50, 'lp': (bp.x, bp.y), 'area': big.area,
               'bbox': big.bounds}
print('sin altura:', len(miss))
if 'SPI' in out: out['SPI']['follow'] = 'CHL'; out['SPI']['iso2'] = 'cl'
for k in list(out):
    if out[k]['en'] == 'Southern Patagonian Ice Field': out[k]['follow'] = 'CHL'; out[k]['iso2'] = 'cl'
pickle.dump(out, open('/home/claude/mont/data/geo_mont.pkl', 'wb'))
print(len(out), sum(len(r) for v in out.values() for r in v['rings']), 'puntos')
