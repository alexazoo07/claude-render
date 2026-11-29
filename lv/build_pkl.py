"""countries.geojson -> countries.pkl (polys + continent) for engine.World. usage: build_pkl.py geojson outdir"""
import sys, json, pickle, numpy as np
gj = json.load(open(sys.argv[1])); polys, cont = {}, {}
for f in gj['features']:
    iso = f['properties']['ADM0_A3']; g = f['geometry']
    if g is None or iso in polys: continue
    rings = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    polys[iso] = [np.array(p[0], np.float64) for p in rings]; cont[iso] = f['properties'].get('CONTINENT', '')
pickle.dump({'polys': polys, 'ids': list(polys), 'cont': cont}, open(sys.argv[2] + '/countries.pkl', 'wb'))
print('ok', len(polys))
