# motor generico pa los videos largos nuevos (cruz, lang, elim, chef)
# el spec se escribe en python con este mini DSL y aqui se resuelve todo a frames
import json, math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS = 60
W = json.load(open(f'{ROOT}/src/world.json'))
for k, v in W.items():
    for f in ('c', 'b'):
        if isinstance(v[f], str): v[f] = json.loads(v[f])
UK = ['ENG', 'SCT', 'WLS', 'NIR']
def parts(k): return UK if k == 'GBR' else [k]
def bbox(ks):
    x0 = y0 = 1e9; x1 = y1 = -1e9
    for k in ks:
        for p in parts(k):
            b = W[p]['b']; x0 = min(x0, b[0][0]); y0 = min(y0, b[0][1]); x1 = max(x1, b[1][0]); y1 = max(y1, b[1][1])
    return x0, y0, x1, y1
def cen(k):
    if k == 'GBR': return [1858, 383]
    return W[k]['c']
def ne(lon, lat):
    l = math.radians(lon); p = math.radians(lat); p2 = p * p; p4 = p2 * p2
    x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return [round(1915 + 700 * x, 1), round(1000 - 700 * y, 1)]

def fitcam(ks, pad=1.0, dx=0, dy=0, zmin=0.45, zmax=9):
    x0, y0, x1, y1 = bbox(ks)
    z = min(1920 * 0.42 / max(1, x1 - x0), 1080 * 0.5 / max(1, y1 - y0)) * pad
    z = max(zmin, min(zmax, z))
    return {'x': round((x0 + x1) / 2 + dx / z, 1), 'y': round((y0 + y1) / 2 + 20 / z + dy / z, 1), 'z': round(z, 3)}

class T:  # texto bilingue
    def __init__(s, es, en=None): s.es = es; s.en = en if en is not None else es
def tx(v, lang):
    if isinstance(v, T): return v.en if lang == 'en' else v.es
    if isinstance(v, dict): return {k: tx(x, lang) for k, x in v.items()}
    if isinstance(v, list): return [tx(x, lang) for x in v]
    return v

class Spec:
    def __init__(s, key, langs=('es',)):
        s.key = key; s.langs = langs; s.lines = []; s.secs = []; s.music = []
    def sec(s, name, **kw):
        s.secs.append(dict(name=name, first=len(s.lines), **kw)); return s
    def L(s, id, who, es, en=None, ev=(), gap=None, mood=None):
        assert not any(l['id'] == id for l in s.lines), id
        s.lines.append(dict(id=id, who=who, es=es, en=en, ev=list(ev), gap=gap, sec=len(s.secs) - 1, mood=mood))
    def N(s, id, es, en=None, *ev, gap=None): s.L(id, 'N', es, en, ev, gap)
    def C(s, id, who, es, en=None, *ev, gap=None, mood=None): s.L(id, who, es, en, ev, gap, mood)

# eventos: dict con 't' y opcionalmente 'w' (prefijo de palabra en es), 'we' (en), 'p' (fraccion), 'dt' (frames extra)
def E(typ, **kw): return dict(type=typ, **kw)

def clean(t): return re.sub(r'\[[^\]]*\]\s*', '', t).strip()

def words_of(al, speed):
    # alineacion por caracteres de elevenlabs -> palabras (s,e) en segundos ya acelerados
    if not al or not al.get('chars'): return []
    out = []; cur = ''; s0 = None; e0 = None
    for ch, a, b in zip(al['chars'], al['start'], al['end']):
        if ch.isspace():
            if cur: out.append({'w': cur, 's': s0 / speed, 'e': e0 / speed}); cur = ''
            continue
        if not cur: s0 = a
        cur += ch; e0 = b
    if cur: out.append({'w': cur, 's': s0 / speed, 'e': e0 / speed})
    # quitar las etiquetas [..]
    res = []; skip = False
    for w in out:
        if w['w'].startswith('['): skip = True
        if not skip: res.append(w)
        if w['w'].endswith(']'): skip = False
    return res

def norm(s): return re.sub(r'[^a-záéíóúñü0-9]', '', s.lower())

def build(spec, vo, lang, dual):
    """vo[lang][id] = {'dur': s, 'words': [...], 'lead': s}. dual -> slot = max(es,en)"""
    L = spec.lines; secs = spec.secs
    st = {}; en = {}; cur = 0.0
    secfirst = {sc['first'] for sc in secs}
    for i, l in enumerate(L):
        g = l['gap'] if l['gap'] is not None else (1.0 if i in secfirst and i > 0 else (0.22 if l['who'] != 'N' else 0.3))
        if i == 0: g = 0.5
        cur += g
        d = vo[lang][l['id']]['dur']
        slot = max(vo[x][l['id']]['dur'] for x in spec.langs) if dual else d
        st[l['id']] = cur; en[l['id']] = cur + d; cur += slot
    total = cur + 4.0
    secst = []
    for j, sc in enumerate(secs):
        a = st[L[sc['first']]['id']] - (0.6 if j else 0.0)
        secst.append(a)
    secen = [secst[j + 1] if j + 1 < len(secs) else total for j in range(len(secs))]
    F = lambda t: int(round(t * FPS))
    def anchor(l, e):
        t0 = st[l['id']]; d = en[l['id']] - t0
        w = e.get('we' if lang == 'en' else 'w')
        if w is None and lang == 'en' and 'w' in e: w = None
        t = None
        if w:
            for q in vo[lang][l['id']]['words']:
                if norm(q['w']).startswith(norm(w)): t = t0 + q['s']; break
        if t is None: t = t0 + d * e.get('p', 0.0)
        return F(t) + e.get('dt', 0)
    evs = []
    for l in L:
        for e in l['ev']:
            f = anchor(l, e)
            d = {k: tx(v, lang) for k, v in e.items() if k not in ('w', 'we', 'p', 'dt', 'stge')}
            d['f0'] = f
            # duracion
            u = e.get('until')
            if u == 'line': d['f1'] = F(en[l['id']]) + 20
            elif u == 'sec' or u is None: d['f1'] = F(secen[l['sec']])
            elif isinstance(u, str): d['f1'] = F(en[u]) + 20 if u in en else F(secen[l['sec']])
            elif isinstance(u, (int, float)): d['f1'] = f + int(u * FPS)
            d.pop('until', None)
            evs.append(d)
    # los levantados duran hasta el siguiente levantamiento (asi no se acumulan caras)
    lifts = sorted([e for e in evs if e['type'] == 'lift'], key=lambda e: e['f0'])
    for i, e in enumerate(lifts):
        nxt = [q['f0'] for q in lifts[i + 1:] if q['f0'] > e['f0'] + 40]
        if nxt: e['f1'] = min(e['f1'], nxt[0] + 12)
    lines = {l['id']: {'st': F(st[l['id']]), 'en': F(en[l['id']]), 'who': l['who'], 'text': clean(tx(T(l['es'], l['en'] or l['es']), lang)), 'mood': l.get('mood')} for l in L}
    # caras automaticas pa los q hablan
    for l in L:
        if l['who'] == 'N': continue
        evs.append({'type': 'spk', 'iso': l['who'], 'f0': lines[l['id']]['st'] - 12, 'f1': lines[l['id']]['en'] + 24, 'mood': l.get('mood') or 'happy'})
    evs.sort(key=lambda e: e['f0'])
    return {'key': spec.key, 'lang': lang, 'total': F(total), 'lines': lines, 'ev': evs, 'secs': [[F(a), F(b), sc['name']] for a, b, sc in zip(secst, secen, secs)]}

def cues(tl, vodir, music):
    sfx = []
    for id, l in tl['lines'].items(): sfx.append([l['st'], 'VO:' + id, 1])
    snd = {'card': ('pop_2', .5), 'paint': ('pop_1', .25), 'elim': ('glitch', .35), 'big': ('pop_3', .45), 'title': ('riser', .3), 'cta': ('select', .55),
           'vsres': ('confirm', .5), 'vs': ('slap', .35), 'counter': ('tick', .4), 'region': ('up', .35), 'flash': ('boom', .4), 'tags': ('tick', .25), 'board': ('pop_4', .4), 'bracket': ('click', .4), 'stamp': ('boom', .45), 'route': ('riser', .25)}
    last = {}
    for e in tl['ev']:
        if e['type'] in snd and not e.get('mute'):
            n, v = snd[e['type']]
            if e['f0'] - last.get(n, -99) < 8: continue
            last[n] = e['f0']; sfx.append([e['f0'], n, v])
        if e['type'] == 'vs' and 'fs' in e: sfx.append([e['fs'] - 75, 'drumroll', .25])
        if e['type'] == 'vs' and 'fw' in e: sfx.append([e['fw'], 'crowd_ohh', .25])
        if e['type'] == 'spk': sfx.append([e['f0'] + 6, 'pop_4', .3])
    return {'total': tl['total'], 'music': music, 'sfx': sfx}

def secf(tl, name):
    for a, b, n in tl['secs']:
        if n == name: return a
    raise KeyError(name)
