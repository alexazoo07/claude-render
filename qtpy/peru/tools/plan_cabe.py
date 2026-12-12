"""rondas, rejilla de hexagonos y tiempos -> data/plan.json
si existe out/timeline.json usa los tiempos de la voz; si no, tiempos estimados (pa probar)"""
import json, math, pickle, os, sys
import numpy as np
from shapely.geometry import Point
from shapely.prepared import prep
P = '/home/claude/peru/'
CO = {c['iso']: c for c in json.load(open(P + 'data/countries.json'))}
G = pickle.load(open(P + 'data/geo_cabe.pkl', 'rb')); HOST = G['host']
A = 1285216.0; UNIT = 1000
NHT = round(A / UNIT)   # 1285
# ---------------------------------------------------------------- rondas
RD = [
 ('RONDA 1', 'LOS VECINOS', ['LOS VECINOS'], ['ECU', 'CHL', 'BOL', 'COL', 'BRA']),
 ('RONDA 2', 'EUROPA', ['EUROPA'], ['ESP', 'FRA', 'DEU', 'GBR', 'ITA', 'PRT', 'NLD', 'CHE', 'BEL', 'SVN', 'LUX', 'AND', 'VAT']),
 ('RONDA 3', 'NORTEAMÉRICA, CENTROAMÉRICA Y CARIBE', ['NORTE Y CENTROAMÉRICA', 'Y EL CARIBE'], ['MEX', 'GTM', 'HND', 'NIC', 'CRI', 'PAN', 'SLV', 'BLZ', 'CUB', 'DOM', 'HTI', 'JAM']),
 ('RONDA 4', 'ASIA', ['ASIA'], ['CHN', 'JPN', 'KOR', 'PHL', 'THA', 'MYS', 'NPL', 'TWN', 'ISR', 'QAT', 'BRN', 'SGP', 'MDV']),
 ('RONDA 5', 'ÁFRICA', ['ÁFRICA'], ['EGY', 'MAR', 'NGA', 'TUN', 'MWI', 'GMB', 'CPV', 'STP', 'SYC']),
 ('RONDA 6', 'ISLAS DEL MUNDO', ['ISLAS DEL MUNDO'], ['IDN', 'MDG', 'NZL', 'ISL', 'IRL', 'LKA', 'TWN', 'PNG', 'CUB', 'BHS', 'JAM', 'FJI', 'CYP', 'TTO']),
 ('RONDA 7', 'LOS QUE HABLAN ESPAÑOL', ['LOS QUE HABLAN', 'ESPAÑOL'], ['ARG', 'COL', 'VEN', 'ECU', 'URY', 'PAN', 'CRI', 'DOM', 'SLV']),
]
small = sorted([c for c in CO.values() if c['iso'] != 'PER' and c['iso'] in G['geo']], key=lambda c: c['area'])
fin = []; cum = 0
for c in small:
    fin.append(c['iso'])
    if cum + c['area'] > A: break
    cum += c['area']
RD.append(('RONDA FINAL', 'DEL MÁS PEQUEÑO AL MÁS GRANDE', ['DEL MÁS PEQUEÑO', 'AL MÁS GRANDE'], fin))
def classify(isos):
    out = []; cum = 0.
    for i in isos:
        a = CO[i]['area']
        if cum + a <= A: cum += a; out.append((i, 'fit', cum))
        else: out.append((i, 'no', cum))
    return out
# ---------------------------------------------------------------- hexagonos
def grid(r):
    b = HOST.bounds; pp = prep(HOST); cs = []
    dx = math.sqrt(3) * r; dy = 1.5 * r
    j = 0; y = b[1] + r * 0.5
    while y < b[3]:
        x = b[0] + (dx / 2 if j % 2 else 0)
        while x < b[2]:
            if pp.contains(Point(x, y)): cs.append((x, y))
            x += dx
        y += dy; j += 1
    return cs
lo, hi = 0.02, 0.5
for _ in range(40):
    r = (lo + hi) / 2; n = len(grid(r))
    if n > NHT: lo = r
    else: hi = r
r = hi; C = grid(r)
for rr in np.linspace(hi * 0.995, hi * 1.005, 40):
    if len(grid(rr)) == NHT: r = rr; C = grid(rr); break
C = np.array(C); x0 = C[:, 0].min()
col = np.floor((C[:, 0] - x0 + 1e-6) / (math.sqrt(3) * r * 1.0)).astype(int)
order = sorted(range(len(C)), key=lambda i: (col[i], -C[i, 1]))
print('hexes', len(C), 'r', r)
# ---------------------------------------------------------------- tiempos (voz colocada sobre la linea de tiempo)
S = json.load(open(P + 'data/script.json')); SL = S['lines']
VD = P + 'voice/'
WORDS = json.load(open(P + 'out/words.json')) if os.path.exists(P + 'out/words.json') else {}
def dur(i):
    p = VD + i + '.wav'
    if os.path.exists(p):
        import subprocess
        return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
    t = SL[i].get('tts', SL[i]['text']); return 0.35 + len(t) * 0.062
PLACED = []          # (id, t0, t1)
vfree = 0.0
def say(i, t):
    """coloca la frase i en t (o cuando quede libre la voz); devuelve (t0,t1,words)"""
    global vfree
    t0 = max(t, vfree + 0.18); d = dur(i); t1 = t0 + d
    PLACED.append({'id': i, 't0': round(t0, 3), 't1': round(t1, 3)}); vfree = t1
    w = [{'w': x['w'], 's': t0 + x['s'], 'e': t0 + x['e']} for x in WORDS.get(i, [])]
    return t0, t1, w
def wt(words, key, default):
    for w in words:
        if key in w['w'].lower(): return w['s']
    return default
byanchor = {}
for i in S['order']:
    a = SL[i]['anchor']; byanchor.setdefault(json.dumps(a), []).append(i)
def lines_for(a): return byanchor.get(json.dumps(a), [])
plan = {'host_area': A, 'unit': UNIT, 'hex': {'c': C.tolist(), 'r': r, 'order': order}, 'rounds': [], 'badges': [], 'bubbles': []}
h1 = say('h1', 0.35); h2 = say('h2', h1[1] + 0.45); h3 = say('h3', h2[1] + 0.35)
plan['intro'] = {'t_title': 0.1, 't_title_end': h1[1] + 0.5, 't_zoom': h1[1] - 0.3, 't_green': h1[1] + 1.4, 't_info': h2[0] - 0.1,
                 't_ask': wt(h3[2], 'cuántos', h3[0] + 2.8) - 0.15, 't_ask_end': h3[1] + 0.6, 't_rule': h3[0] - 0.1}
clock = h3[1] + 0.9
def cameo(i, t, who):
    k0, k1, kw = say(i, t)
    plan['bubbles'].append({'t0': k0 - 0.05, 't1': k1 + 0.6, 'text': SL[i]['text'], 'who': who, 'id': i})
    return k1
for ri, (tag, name, lines, isos) in enumerate(RD):
    rl = lines_for(['r', ri]); t0, t1, w = say(rl[0], clock + 0.2) if rl else (clock, clock + 2, [])
    R = {'tag': tag, 'name': name, 'card_lines': lines, 't0': t0 - 0.25, 'card_dur': max(2.3, t1 - t0 + 0.7), 'items': []}
    clock = max(t1 + 0.35, R['t0'] + R['card_dur'] + 0.15); k = 0
    fast = tag == 'RONDA FINAL'
    for j, (iso, kind, cum) in enumerate(classify(isos)):
        it = {'iso': iso, 'kind': kind, 't_in': clock}
        nl = [x for x in lines_for(['c', ri, j]) if SL[x]['who'] == 'narr']
        km_ = [x for x in lines_for(['c', ri, j]) if SL[x]['who'] != 'narr']
        tiny = CO[iso]['area'] < 3000
        if nl: a0, a1, aw = say(nl[0], clock + 0.12)
        else: a0 = a1 = clock; aw = []
        if kind == 'fit':
            k1 = max(k + 1, int(round(cum / A * NHT))); k1 = min(k1, NHT); k0_ = min(k, k1 - 1); it.update(k0=k0_, k1=k1); k = k1
            if fast: it['t_fly0'] = clock + (0.4 if tiny else 0.6); fl = 0.9 if tiny else 1.4
            else: it['t_fly0'] = clock + 0.9; fl = 1.1 if tiny else 1.6
            for x in km_:
                if SL[x]['who'] != 'host':
                    e = cameo(x, max(a1 + 0.1, clock + 0.6), iso); it['t_fly0'] = max(it['t_fly0'], e - 0.25)
            it['t_fly1'] = it['t_fly0'] + fl
            end = it['t_fly1'] + (0.35 if fast else 0.5)
            for x in km_:
                if SL[x]['who'] == 'host':
                    e = cameo(x, it['t_fly1'] - 0.1, 'host'); end = max(end, e + 0.2)
            # la siguiente entra cuando la frase casi acaba
            if nl:
                end = max(end, a1 - (0.55 if not fast else 0.35))
            clock = end
        else:
            it['t_card'] = (wt(aw, 'cabe', a0 + 1.0) if nl else clock + 1.2) - 0.05
            it['t_card'] = max(it['t_card'], clock + 0.9)
            end = max(a1 + 0.5, it['t_card'] + 2.2)
            for x in km_:
                who = SL[x]['who']
                e = cameo(x, (a1 + 0.1) if who != 'host' else a1 + 0.1, 'host' if who == 'host' else iso); end = max(end, e + 0.4)
            it['t_no1'] = end; clock = end + 0.55
        R['items'].append(it)
    sl = lines_for(['s', ri])
    if sl: s0, s1, sw = say(sl[0], clock + 0.3); clock = s1 + 0.3
    R['t_reset'] = clock + 0.2 if tag != 'RONDA FINAL' else 1e9; clock += 1.3
    plan['rounds'].append(R)
    if ri == 2:
        c0, c1, cw = say('cta', clock + 0.2)
        plan['cta'] = {'t0': c0 - 0.35, 't1': c1 + 0.8, 't_click': wt(cw, 'suscríbete', c0 + (c1 - c0) * 0.6) + 0.25}
        clock = c1 + 1.3
f1 = say('f1', clock + 0.8); f2 = say('f2', f1[1] + 0.6); f3 = say('f3', f2[1] + 0.6); f4 = say('f4', f3[1] + 0.9)
F0, F1, fw = f1; B0, B1, bw = f2; Q0, Q1, qw = f3; O0, O1, ow = f4
n = sum(1 for it in plan['rounds'][-1]['items'] if it['kind'] == 'fit')
regs = {}
for it in plan['rounds'][-1]['items']:
    if it['kind'] == 'fit':
        rg = {'EL MÁS PEQUEÑO': 'EUROPA', 'EL CARIBE': 'AMÉRICA', 'NORTEAMÉRICA Y CENTROAMÉRICA': 'AMÉRICA', 'SUDAMÉRICA': 'AMÉRICA'}.get(CO[it['iso']]['region'], CO[it['iso']]['region']); regs[rg] = regs.get(rg, 0) + 1
NM = {'EUROPA': 'Europa', 'AMÉRICA': 'América y Caribe', 'ÁFRICA': 'África', 'OCEANÍA': 'Oceanía', 'ASIA': 'Asia', 'NORTEAMÉRICA Y CENTROAMÉRICA': 'Centroamérica'}
cols = [(0.16, 0.40, 0.85), (0.89, 0.20, 0.22), (0.98, 0.62, 0.12), (0.22, 0.70, 0.25), (0.6, 0.3, 0.8), (0.1, 0.7, 0.75), (0.9, 0.4, 0.6)]
bars = sorted([(NM.get(k, k.title()), v) for k, v in regs.items()], key=lambda x: -x[1])
LIST = [('ECU', 'ECUADOR en Perú', A / CO['ECU']['area'], 'g'), ('ESP', 'ESPAÑA en Perú', A / CO['ESP']['area'], 'g'), ('CHL', 'CHILE en Perú', A / CO['CHL']['area'], 'g'),
        ('CRI', 'COSTA RICA en Perú', A / CO['CRI']['area'], 'g'), ('MEX', 'PERÚ en México', CO['MEX']['area'] / A, 'r'), ('BRA', 'PERÚ en Brasil', CO['BRA']['area'] / A, 'r')]
plan['final'] = {'n': n, 't_answer': F0 - 0.2, 't_bars': B0 - 0.2, 't_list': Q0 - 0.2, 't_outro': O0 - 0.2,
                 'bars': [(a, b, cols[i % len(cols)]) for i, (a, b) in enumerate(bars)],
                 'list': [{'iso': a, 'label': b, 'x': x, 'c': c, 't': wt(qw, kw_, Q0 + 0.9 + i * ((Q1 - Q0 - 1) / len(LIST))) - 0.1} for i, ((a, b, x, c), kw_) in enumerate(zip(LIST, ['ecuador', 'españa', 'chile', 'costa', 'méxico', 'brasil']))]}
plan['dur'] = O1 + 3.0
plan['voice'] = PLACED
# carteles (hitos) y bocadillos
def badge_after(ri, j, txt, c='g', dur=2.6):
    it = plan['rounds'][ri]['items'][j]; t = it.get('t_fly1', it.get('t_no1')) + 0.1
    plan['badges'].append({'t0': t, 't1': t + dur, 'text': txt, 'c': c})
def pc(ri, j): return fmt1(sum(CO[x['iso']]['area'] for x in plan['rounds'][ri]['items'][:j + 1] if x['kind'] == 'fit') / A * 100)
def fmt1(x): return f'{x:.1f}'.replace('.', ',')
badge_after(0, 1, f'¡CHILE ENTERO DENTRO!', 'g')
badge_after(1, 1, f'¡ESPAÑA + FRANCIA · {pc(1, 1)} %!', 'g')
badge_after(1, 9, f'¡{pc(1, 9)} % LLENO!', 'y')
badge_after(2, 7, '¡TODA CENTROAMÉRICA: 40 %!', 'g')
badge_after(3, 12, '¡QUEDAN 320 km²!', 'y')
badge_after(4, 0, '¡EGIPTO ENTERO DENTRO!', 'g')
badge_after(5, 11, '¡POR SOLO 400 km²!', 'y')
badge_after(6, 1, '¡COLOMBIA ENTERA DENTRO!', 'g')
rf = plan['rounds'][-1]['items']
half = next(j for j, it in enumerate(rf) if it['kind'] == 'fit' and sum(CO[x['iso']]['area'] for x in rf[:j + 1]) > A / 2)
badge_after(7, half, '¡MITAD LLENA!', 'g')
# los carteles no se pisan con el pais siguiente
allin = sorted(it['t_in'] for r in plan['rounds'] for it in r['items'])
for b in plan['badges']:
    nx = next((t for t in allin if t > b['t0'] + 0.2), 1e9)
    b['t1'] = max(b['t0'] + 1.3, min(b['t1'], nx + 0.3))
# la tarjeta de peru no aparece hasta que se ha ido el titulo
plan['intro']['t_info'] = max(plan['intro']['t_info'], plan['intro']['t_title_end'] + 0.45)
json.dump(plan, open(P + 'data/plan.json', 'w'), ensure_ascii=False)
print('dur', round(plan['dur'], 1), 'final n', n, 'regs', regs)
