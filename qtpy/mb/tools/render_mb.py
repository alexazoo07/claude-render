"""¿Qué Tiene? — vídeo largo "La marca más famosa de cada país" (mismo motor que el de territorio).
  python3 tools/render_mb.py video out/part.mp4 F0 F1
  python3 tools/render_mb.py still out/x.jpg T1 T2 ...
"""
import json, math, pickle, subprocess, sys, wave, os
from functools import lru_cache
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '/home/claude/qt/tools'); import ee
sys.path.insert(0, '/home/claude/mb/tools'); import brands

W, H, FPS = 1920, 1080, 60
P = '/home/claude/mb/'
D = P + 'data/'
G = pickle.load(open(D + 'geo.pkl', 'rb'))
TL = json.load(open(P + 'out/timeline.json'))
LV = {k: np.load(D + ('map.npy' if k == 1 else f'map_{k}.npy'), mmap_mode='r') for k in (1, 2, 4, 8, 16)}
FONT = D + 'Fredoka.ttf'
OCEAN = (12, 47, 66)
SEC = {k: (nm, col) for k, nm, col in brands.SECTORS}
SEC_SHORT = {'BEB': 'COMIDA', 'TEC': 'TECNO', 'MOT': 'MOTOR', 'MOD': 'MODA', 'FIN': 'BANCOS'}
SEC_EX = {'BEB': 'Cervezas, refrescos, café…', 'TEC': 'Móviles, apps, juegos…', 'MOT': 'Coches y aerolíneas', 'MOD': 'Ropa, lujo, juguetes…', 'FIN': 'Bancos y petroleras'}
SEC_ORDER = ['BEB', 'TEC', 'MOT', 'MOD', 'FIN']
GREY = (128, 134, 146)
CO = json.load(open(D + 'countries.json'))
S = json.load(open(D + 'script.json'))
NCO = len(CO)

# ------------------------------------------------------------------ tiempos
L = {l['id']: l for l in TL['lines']}
def script_words(lid):
    ws = L[lid]['words']; toks = S['lines'][lid]['text'].replace('...', '… ').split()
    if len(toks) == len(ws): return [{'w': a, 's': b['s'], 'e': b['e']} for a, b in zip(toks, ws)]
    t0, t1 = L[lid]['t0'], L[lid]['t1']; n = sum(len(x) for x in toks); acc = 0; out = []
    for a in toks:
        out.append({'w': a, 's': t0 + (t1 - t0) * acc / n, 'e': 0}); acc += len(a)
    return out
def wt(lid, pref, k=0, end=False):
    ws = L[lid]['words']
    hits = [w for w in ws if w['w'].lower().strip('¿?¡!.,:').startswith(pref.lower())]
    if hits:
        w = hits[min(k, len(hits) - 1)]; return w['e'] if end else w['s']
    import difflib
    sc = [difflib.SequenceMatcher(None, pref.lower(), w['w'].lower().strip('¿?¡!.,:')[:len(pref) + 1]).ratio() for w in ws]
    j = int(np.argmax(sc)) if ws else -1
    return (ws[j]['e'] if end else ws[j]['s']) if j >= 0 and sc[j] > 0.5 else L[lid]['t0']

# elementos en orden: países, grupos "sin marca" y escenas especiales
ITEMS = []
CT = []
BU = []
for b in S.get('bursts', []):
    x = dict(b, t0=L[b['id'] + 'a']['t0'], kind_='b', ta=L[b['id'] + 'a'], tb=L[b['id'] + 'b']); BU.append(x); ITEMS.append(x)
BUBY = {i: b for b in BU for i in b['isos']}
def name_time(lid, name, k=0):
    """momento en que se dice el nombre (primera palabra) dentro de una línea"""
    ws = L[lid]['words']; first = name.split()[0].lower().strip('.,')
    import difflib
    best = None
    for j, w in enumerate(ws):
        sc = difflib.SequenceMatcher(None, first, w['w'].lower().strip('¿?¡!.,:')).ratio()
        if best is None or sc > best[0]: best = (sc, j)
    return ws[best[1]]
for i, c in enumerate(CO):
    c = dict(c); iso = c['iso']
    if c['burst']:
        b = BUBY[iso]; tb = b['tb']
        # el nombre del país en la línea de resultados -> la marca ganadora llega justo después
        ws = tb['words']; names = [CO_[ 'name'] for CO_ in CO if CO_['iso'] in b['isos']]
        j = b['isos'].index(iso)
        seq = [w for w in ws]
        # reparto por orden: buscar nombres secuencialmente
        t_name = None; pos = 0
        for jj, iso2 in enumerate(b['isos']):
            nm = next(x['name'] for x in CO if x['iso'] == iso2).split()[0].lower()
            import difflib
            cand = [(difflib.SequenceMatcher(None, nm, seq[p]['w'].lower().strip('.,')).ratio(), p) for p in range(pos, len(seq))]
            sc, p = max(cand[:6]) if cand else (0, len(seq) - 1)
            if jj == j: t_name = seq[p]; break
            pos = p + 1
        pill = (t_name['e'] if t_name else tb['t0']) + 0.35
        ct = dict(c, t0=b['t0'], pill=pill, talk=None, iso2=G[iso]['iso2'], kind_='cb', spin0=b['ta']['t1'] - 0.2, spin1=pill)
        CT.append(ct); continue
    n = L['n_' + iso]; ws = n['words']
    if c['vbrand'] is None:
        k_ = len(c['name'].split()) + len(brands.B[iso][1].split()) - 1
        pill = ws[min(k_, len(ws) - 1)]['e']; spin0 = spin1 = None
    else:
        w = L['w_' + iso]; pill = w['t0'] + 0.02; spin0 = n['t1'] - 0.05; spin1 = w['t0']
    ct = dict(c, t0=n['t0'], pill=pill, talk=L.get('c_' + iso), iso2=G[iso]['iso2'], kind_='c', spin0=spin0, spin1=spin1)
    CT.append(ct); ITEMS.append(ct)
CT.sort(key=lambda c: (c['pill']))
for i, c in enumerate(CT):
    c['idx'] = i
    c['newreg'] = i == 0 or c['region'] != CT[i - 1]['region']
GR = []
for g in S['groups']:
    x = dict(g, t0=L[g['id']]['t0'], kind_='g'); GR.append(x); ITEMS.append(x)
SPS = []
for sp in S['specials']:
    x = dict(sp, t0=L[sp['ids'][0]]['t0'], kind_='s'); SPS.append(x); ITEMS.append(x)
ITEMS.sort(key=lambda x: x['t0'])
T_E1 = L['e1']['t0']
for k, x in enumerate(ITEMS):
    nxt = ITEMS[k + 1]['t0'] if k + 1 < len(ITEMS) else T_E1
    x['t1'] = nxt - (0.1 if ITEMS[k + 1:] and ITEMS[k + 1]['kind_'] != 'c' else 0.0) if k + 1 < len(ITEMS) else T_E1 - 0.2
    x['next_t0'] = nxt
for g in GR: g['t1'] = g['next_t0'] - 0.3
for b in BU: b['t1'] = b['next_t0'] - 0.3
for c in CT:
    if c['kind_'] == 'cb': c['t1'] = c['pill'] + 0.25; c['next_t0'] = c['t1']
for sp in SPS: sp['t1'] = sp['next_t0'] - 0.3
def sp_at(t):
    for sp in SPS:
        if sp['t0'] - 0.5 <= t <= sp['t1'] + 0.3: return sp
    return None
def bu_at(t):
    for b in BU:
        if b['t0'] - 0.5 <= t <= b['t1'] + 0.3: return b
    return None
def gr_at(t):
    for g in GR:
        if g['t0'] - 0.5 <= t <= g['t1'] + 0.3: return g
    return None
def cur_item_unused(t):
    c = None
    for x in ITEMS:
        if t >= x['t0'] - 0.12: c = x
    return c
T_VAMOS = L['h4']['t1']
T_LEG = [L['h3']['t0'] + 0.4 + 0.3 * i for i in range(5)]

with wave.open(P + 'out/voice.wav') as wf:
    VOX = np.frombuffer(wf.readframes(wf.getnframes()), '<i2').astype(np.float32) / 32768
VSR = 48000
def vox_env(t):
    i = int(t * VSR); a = VOX[max(0, i - 900): i + 900]
    return float(np.sqrt(np.mean(a * a))) if len(a) else 0.0

# ------------------------------------------------------------------ utilidades
def ease(u): u = min(1, max(0, u)); return u * u * u * (u * (u * 6 - 15) + 10)
def back(u):
    u = min(1, max(0, u)); c = 1.4; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2
@lru_cache(None)
def font(size, weight='Bold'):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name(weight); return f
@lru_cache(None)
def flag(iso2, kind='4x3'):
    p = D + f'flags/{iso2}_{kind}.png'
    try: return np.asarray(Image.open(p).convert('RGB'))
    except FileNotFoundError:
        import cairosvg, io
        w, h = (1200, 900) if kind == '4x3' else (400, 400)
        png = cairosvg.svg2png(url=f'/home/claude/gcd/node_modules/flag-icons/flags/{kind}/{iso2}.svg', output_width=w, output_height=h)
        im = Image.open(io.BytesIO(png)).convert('RGB'); im.save(p); return np.asarray(im)
@lru_cache(None)
def flag_small(iso2, w, h, rad=6):
    im = Image.fromarray(flag(iso2)).resize((w, h), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), rad, fill=255); im.putalpha(m); return im
def mbox(iso):
    g = G[iso]
    if iso in ('USA', 'FJI', 'KIR', 'RUS'):
        rings = g['simp'][8]; big = max(rings, key=lambda r: cv2.contourArea(r[0]))
        x, y = big[0][:, 0], big[0][:, 1]; return np.array([x.min(), y.min(), x.max(), y.max()])
    return g['mbox']
def to_scr(px, py, cam):
    cx, cy, w = cam; s = w / W; return (px - cx) / s + W / 2, (py - cy) / s + H / 2

# ------------------------------------------------------------------ logos
LOGO_META = json.load(open(P + 'logos/meta.json')) if os.path.exists(P + 'logos/meta.json') else {}
@lru_cache(None)
def logo_src(key):
    p = P + f'logos/{key}.png'
    if os.path.exists(p): return Image.open(p).convert('RGBA')
    return None
@lru_cache(None)
def wordmark(text, col):
    f = font(120); tw = int(f.getlength(text)) + 20
    im = Image.new('RGBA', (tw, 150), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((10, 75), text, font=f, fill=col + (255,), anchor='lm')
    return im.crop(im.getbbox())
@lru_cache(4096)
def logo_card(key, h, text=None, col=(40, 40, 50)):
    """logo dentro de una tarjeta blanca redondeada con contorno (o oscura si el logo es claro)"""
    h = max(12, int(h)); src = logo_src(key)
    if src is None: src = wordmark(text or key, col)
    dark = LOGO_META.get(key, {}).get('dark', False)
    pad = max(3, int(h * 0.14)); ih = h - 2 * pad
    ar = src.width / src.height
    iw = ih * ar
    if iw > ih * 3.6: iw = ih * 3.6; ih = iw / ar
    iw, ih = max(1, int(iw)), max(1, int(ih))
    S2 = 2
    cw = max(h, iw + 2 * pad)
    card = Image.new('RGBA', ((cw + 6) * S2, (h + 8) * S2), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
    r = int(h * 0.22) * S2
    d.rounded_rectangle((3 * S2, 5 * S2, (cw + 3) * S2, (h + 7) * S2), r, fill=(0, 0, 0, 70))
    d.rounded_rectangle((1 * S2, 1 * S2, (cw + 1) * S2, (h + 1) * S2), r, fill=((30, 32, 40, 255) if dark else (255, 255, 255, 255)),
                        outline=(25, 25, 30, 255), width=max(2, int(h * 0.035)) * S2)
    lg = src.resize((iw * S2, ih * S2), Image.LANCZOS)
    card.alpha_composite(lg, (int((cw + 2 - iw) / 2 * S2), int((h + 2 - ih) / 2 * S2)))
    return card.resize((cw + 6, h + 8), Image.LANCZOS)
def brand_card(c, h, which=None):
    w = which or c.get('win', 'F')
    if w == 'V' and c.get('vbrand'): return logo_card('V_' + c['iso'], h, c['vbrand'], SEC[c['vsec']][1])
    return logo_card(c['iso'], h, c['brand'], SEC[c['sec']][1])
def paste_c(base, im, x, y, alpha=1.0):
    if alpha < 0.999:
        im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
    base.alpha_composite(im, (int(x - im.width / 2), int(y - im.height / 2)))

# ------------------------------------------------------------------ cámara
WORLD = (10250.0, 4650.0, 15800.0)
def view_for(iso):
    b = mbox(iso); bw, bh = b[2] - b[0], b[3] - b[1]
    w = max(bw * (1.45 if iso == 'RUS' else 2.0), bh * 2.0 * 16 / 9, 700.0)
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    s = w / W
    return (cx + 70 * s, cy + 40 * s, w)
def view_box(isos, k=1.35, up=0.0, minw=900.0):
    bs = np.array([mbox(i) for i in isos]); b = (bs[:, 0].min(), bs[:, 1].min(), bs[:, 2].max(), bs[:, 3].max())
    bw, bh = b[2] - b[0], b[3] - b[1]
    w = max(bw * k, bh * k * 16 / 9, minw); s = w / W
    return ((b[0] + b[2]) / 2 + 60 * s, (b[1] + b[3]) / 2 + up * s, w)
SEG = [(0.0, None, (10550.0, 4380.0, 15800.0), 0.0015)]
for i, c in enumerate(CT):
    if c['kind_'] == 'cb': continue
    if i == 0: st, du = T_VAMOS - 0.05, c['t0'] + 0.55 - (T_VAMOS - 0.05)
    elif c['newreg']: st, du = c['t0'] - 1.05, 1.6
    else: st, du = c['t0'] - 0.55, 0.95
    SEG.append((st, du, view_for(c['iso']), 0.022))
for b in BU:
    isos = [i for i in b['isos'] if i not in ('FJI',)] or b['isos']
    SEG.append((b['t0'] - 0.6, 1.3, view_box(isos, 1.25, up=-120, minw=1400.0), 0.004))
NOCAM = {'KIR', 'TUV', 'FJI', 'WSM', 'TON', 'MDV', 'SYC', 'MUS', 'COM', 'CPV', 'STP'}
for g in GR:
    isos = [i for i in g['isos'] if i not in NOCAM] or g['isos']
    if g['id'] == 'g_OCE': isos = ['PNG', 'SLB', 'VUT', 'NRU', 'MHL', 'FSM', 'PLW']
    v = view_box(isos, 1.5, up=60)
    SEG.append((g['t0'] - 0.6, 1.4, v, 0.006))
SPV = {'coke': None, 'rum': ['CUB', 'HTI', 'JAM', 'DOM', 'BRB', 'TTO', 'BHS', 'NIC', 'GUY'], 'quiz': None, 'versus': ['DEU'],
       'owners': ['GBR', 'SWE', 'IND', 'CHN'], 'redbull': ['THA', 'AUT', 'ITA'], 'origins': ['FIN', 'KOR', 'JPN']}
for sp in SPS:
    if sp['type'] == 'rank': continue
    isos = SPV[sp['type']]
    if isos is None: v = (10250.0, 4500.0, 15200.0)
    elif sp['type'] == 'versus': v = view_box(isos, 2.6, up=40)
    elif sp['type'] == 'rum':
        bs = np.array([mbox(i) for i in isos]); bm = ee.to_px(-64.75, 32.3)
        b = (bs[:, 0].min(), min(bs[:, 1].min(), bm[1] - 150), max(bs[:, 2].max(), bm[0] + 150), bs[:, 3].max())
        w_ = max((b[2] - b[0]) * 1.2, (b[3] - b[1]) * 1.3 * 16 / 9); s_ = w_ / W
        v = ((b[0] + b[2]) / 2 + 40 * s_, (b[1] + b[3]) / 2 - 140 * s_, w_)
    elif sp['type'] == 'redbull': v = view_box(isos, 1.55, up=-60)
    else: v = view_box(isos, 1.35, up=60)
    SEG.append((sp['t0'] - 0.45, 1.3, v, 0.004))
T_END = next(sp for sp in SPS if sp['type'] == 'rank')['t0'] - 0.5
SEG.append((T_END, 2.2, (10250.0, 4650.0, 15200.0), 0.006))
SEG.sort(key=lambda x: x[0])
def cam_at(t):
    st = None
    for k, (t0, dur, tgt, push) in enumerate(SEG):
        if t < t0: break
        if k == 0:
            st = (tgt[0], tgt[1], tgt[2] * (1 - push * t)); continue
        prev = cam_eval_hold(k - 1, t0)
        u = (t - t0) / dur
        if u >= 1:
            st = (tgt[0], tgt[1], tgt[2] * (1 - push * min(t - t0 - dur, 25)))
        else:
            e = ease(u)
            d = math.hypot(tgt[0] - prev[0], tgt[1] - prev[1])
            bump = 0.55 * math.log1p(d / (0.5 * (tgt[2] + prev[2])))
            lw = math.log(prev[2]) + (math.log(tgt[2]) - math.log(prev[2])) * e + bump * math.sin(math.pi * e)
            st = (prev[0] + (tgt[0] - prev[0]) * e, prev[1] + (tgt[1] - prev[1]) * e, math.exp(lw))
    return st
def cam_eval_hold(k, t):
    t0, dur, tgt, push = SEG[k]
    if k == 0: return (tgt[0], tgt[1], tgt[2] * (1 - push * t))
    if t >= t0 + dur: return (tgt[0], tgt[1], tgt[2] * (1 - push * min(t - t0 - dur, 25)))
    return cam_at(t - 1e-6)

# ------------------------------------------------------------------ mapa
def map_frame(cx, cy, w):
    s = w / W
    k = 1
    for kk in (2, 4, 8, 16):
        if s / kk >= 0.9: k = kk
    A = LV[k]; sk = s / k
    x0 = (cx - W / 2 * s) / k; y0 = (cy - H / 2 * s) / k
    ix0, iy0 = int(math.floor(x0)) - 2, int(math.floor(y0)) - 2
    ix1, iy1 = int(math.ceil(x0 + W * sk)) + 3, int(math.ceil(y0 + H * sk)) + 3
    cx0, cy0 = max(0, ix0), max(0, iy0); cx1, cy1 = min(A.shape[1], ix1), min(A.shape[0], iy1)
    crop = np.ascontiguousarray(A[cy0:cy1, cx0:cx1])
    M = np.array([[sk, 0, x0 - cx0], [0, sk, y0 - cy0]], np.float64)
    return cv2.warpAffine(crop, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT, borderValue=OCEAN)
def poly_screen(iso, cam):
    cx, cy, w = cam; s = w / W
    tol = 0.5
    for t in (1, 2, 4, 8, 16, 32):
        if t <= 0.7 * s: tol = t
    x0, y0 = cx - W / 2 * s, cy - H / 2 * s
    return [[((r - (x0, y0)) / s * 8).round().astype(np.int32) for r in rings] for rings in G[iso]['simp'][tol]]
def on_screen(iso, cam, pad=200):
    cx, cy, w = cam; s = w / W; b = G[iso]['bbox']
    return not (b[2] < cx - (W / 2 + pad) * s or b[0] > cx + (W / 2 + pad) * s or b[3] < cy - (H / 2 + pad) * s or b[1] > cy + (H / 2 + pad) * s)
def mask_of(polys):
    m = np.zeros((H, W), np.uint8)
    flat = [r for p in polys for r in p]
    if flat: cv2.fillPoly(m, flat, 255, lineType=cv2.LINE_AA, shift=3)
    return m
def stroke(img, polys, color, th, alpha=1.0, glow=0.0):
    flat = [r for p in polys for r in p]
    if not flat: return
    lay = np.zeros((H, W), np.uint8)
    cv2.polylines(lay, flat, True, 255, max(1, int(round(th))), lineType=cv2.LINE_AA, shift=3)
    a = lay.astype(np.float32)[..., None] / 255 * alpha
    if glow:
        g = cv2.GaussianBlur(lay, (0, 0), 5).astype(np.float32)[..., None] / 255 * glow
        img[:] = img * (1 - g) + np.array(color, np.float32) * g
    img[:] = img * (1 - a) + np.array(color, np.float32) * a
def flag_fill(img, iso, cam, alpha, mask):
    if alpha <= 0.003: return
    cx, cy, w = cam; s = w / W; x0, y0 = cx - W / 2 * s, cy - H / 2 * s
    b = mbox(iso); fl = flag(G[iso]['iso2'])
    fh, fw = fl.shape[:2]
    sx_ = (b[2] - b[0]) / fw * 1.04; sy_ = (b[3] - b[1]) / fh * 1.04
    sy_ = min(max(sy_, sx_ / 2.6), sx_ * 2.6)
    ccx, ccy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    A = np.array([[sx_ / s, 0, (ccx - x0 - fw / 2 * sx_) / s], [0, sy_ / s, (ccy - y0 - fh / 2 * sy_) / s]])
    if max(fw * sx_, fh * sy_) / s < 6: return
    f = cv2.warpAffine(fl, A, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT if sx_ / s < 8 else cv2.BORDER_REPLICATE).astype(np.float32)
    lum = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    hp = lum - cv2.GaussianBlur(lum, (0, 0), 5)
    shade = np.clip(0.80 + 0.38 * lum / 255 + hp / 70, 0.55, 1.3)[..., None]
    f = np.clip(f * shade, 0, 255)
    a = mask.astype(np.float32)[..., None] / 255 * alpha
    img[:] = img * (1 - a) + f * a
def fill_many(img, isos, cam, color, alpha, edge=0.0):
    flat = []
    for iso in isos:
        if on_screen(iso, cam): flat += [r for p_ in poly_screen(iso, cam) for r in p_]
    if not flat or alpha <= 0.005: return
    Mk = np.zeros((H, W), np.uint8); cv2.fillPoly(Mk, flat, 255, lineType=cv2.LINE_AA, shift=3)
    M = Mk.astype(np.float32)[..., None] / 255 * alpha
    img[:] = img * (1 - M) + np.array(color, np.float32) * M
    if edge: stroke(img, [flat], (255, 255, 255), 1.8, edge, 0.3 * edge)

# ------------------------------------------------------------------ caras
def face(img_pil, x, y, R, t, talk=0.0, look=(0.0, 0.0), blink_seed=0.0, mood='ok'):
    if R < 2.5: return
    S3 = 3; pw = int(R * 6.4); ph = int(R * 5.0)
    lay = Image.new('RGBA', (pw * S3, ph * S3), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    cxp, cyp = pw * S3 / 2, ph * S3 * 0.42; r = R * S3
    bl = ((t + blink_seed) % 3.7)
    lid = 1.0 if bl > 0.12 else abs(bl - 0.06) / 0.06
    for sx in (-1, 1):
        ex = cxp + sx * r * 1.12
        d.ellipse((ex - r, cyp - r * 1.08, ex + r, cyp + r * 1.08), fill=(255, 255, 255, 255), outline=(15, 15, 18, 255), width=int(r * 0.14))
        if lid > 0.15:
            pr = r * (0.36 if mood == 'shock' else 0.52); px = ex + look[0] * r * 0.32; py = cyp + look[1] * r * 0.3
            d.ellipse((px - pr, py - pr * lid, px + pr, py + pr * lid), fill=(12, 12, 14, 255))
            d.ellipse((px - pr * 0.62, py - pr * 0.72 * lid, px - pr * 0.12, py - pr * 0.22 * lid), fill=(255, 255, 255, 255))
        else:
            d.line((ex - r * 0.8, cyp, ex + r * 0.8, cyp), fill=(15, 15, 18, 255), width=int(r * 0.16))
        d.ellipse((ex - r * 0.75 + sx * r * 0.35, cyp + r * 1.15, ex + r * 0.45 + sx * r * 0.35, cyp + r * 1.55), fill=(255, 120, 140, 110))
        if mood == 'sad':
            d.line((ex - r * 0.7, cyp - r * 1.25 - sx * r * 0.2, ex + r * 0.7, cyp - r * 1.25 + sx * r * 0.2), fill=(15, 15, 18, 255), width=int(r * 0.16))
    my = cyp + r * 1.55
    if talk > 0.05 or mood == 'shock':
        o = r * (0.12 + 0.55 * min(1, max(talk, 0.7 if mood == 'shock' else 0)))
        d.rounded_rectangle((cxp - r * 0.42, my - o * 0.3, cxp + r * 0.42, my + o), radius=int(r * 0.3), fill=(90, 20, 30, 255), outline=(15, 15, 18, 255), width=int(r * 0.1))
        d.ellipse((cxp - r * 0.25, my + o * 0.35, cxp + r * 0.25, my + o * 0.95), fill=(230, 90, 110, 255))
    elif mood == 'sad':
        d.arc((cxp - r * 0.4, my, cxp + r * 0.4, my + r * 0.6), 200, 340, fill=(15, 15, 18, 255), width=int(r * 0.13))
    else:
        d.arc((cxp - r * 0.4, my - r * 0.35, cxp + r * 0.4, my + r * 0.25), 20, 160, fill=(15, 15, 18, 255), width=int(r * 0.13))
    lay = lay.resize((pw, ph), Image.LANCZOS)
    img_pil.alpha_composite(lay, (int(x - pw / 2), int(y - ph * 0.42)))

# ------------------------------------------------------------------ HUD
DARK = (17, 22, 30); CREAM = (255, 248, 230); INK = (28, 30, 36); YEL = (255, 206, 40)
def txt(d, xy, s, f, fill, anchor='la', stroke_w=0, stroke_fill=(0, 0, 0)):
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke_w, stroke_fill=stroke_fill)
def shadow_box(base, box, rad, fill, alpha=255, outline=None, ow=0, sh=8):
    x0, y0, x1, y1 = [int(v) for v in box]
    m = Image.new('RGBA', base.size, (0, 0, 0, 0)); dm = ImageDraw.Draw(m)
    dm.rounded_rectangle((x0 + 3, y0 + 6, x1 + 3, y1 + 6), rad, fill=(0, 0, 0, 90))
    m = m.filter(ImageFilter.GaussianBlur(sh)) if sh else m
    base.alpha_composite(m)
    ImageDraw.Draw(base).rounded_rectangle((x0, y0, x1, y1), rad, fill=fill + (alpha,), outline=outline, width=ow)
def scaled_layer(base, draw_fn, box, sc, alpha=1.0):
    x0, y0, x1, y1 = [int(v) for v in box]
    lay = Image.new('RGBA', (x1 - x0 + 40, y1 - y0 + 40), (0, 0, 0, 0)); draw_fn(lay, 20, 20)
    if sc != 1:
        nw, nh = max(1, int(lay.width * sc)), max(1, int(lay.height * sc)); lay = lay.resize((nw, nh), Image.LANCZOS)
    if alpha < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * alpha)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    base.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))
def panel(base, box, draw, ap): scaled_layer(base, draw, box, max(0.01, ap))
def card_bg(dd, ox, oy, w, h, fill=CREAM, outline=(255, 255, 255), ow=4, rad=24):
    dd.rounded_rectangle((ox, oy + 8, ox + w, oy + h + 8), rad, fill=(0, 0, 0, 90))
    dd.rounded_rectangle((ox, oy, ox + w, oy + h), rad, fill=fill + (255,) if len(fill) == 3 else fill, outline=outline + (255,) if len(outline) == 3 else outline, width=ow)
@lru_cache(None)
def countryball(iso2, R):
    S3 = 3; r = R * S3
    im = Image.new('RGBA', (2 * r + 12 * S3, 2 * r + 12 * S3), (0, 0, 0, 0))
    fl = Image.fromarray(flag(iso2, '1x1')).resize((2 * r, 2 * r), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255); fl.putalpha(m)
    d = ImageDraw.Draw(im); o = 6 * S3
    d.ellipse((o - 3 * S3, o - 3 * S3, o + 2 * r + 3 * S3, o + 2 * r + 3 * S3), fill=(255, 255, 255, 255))
    im.alpha_composite(fl, (o, o))
    d.ellipse((o, o, o + 2 * r, o + 2 * r), outline=(15, 15, 18, 255), width=int(1.6 * S3))
    return im.resize((im.width // S3, im.height // S3), Image.LANCZOS)
def badge(lay, t, t0, label):
    ap = back((t - t0 + 0.3) / 0.4)
    def b(l, ox, oy):
        dd = ImageDraw.Draw(l); fw = max(420, font(40).getlength(label) + 70)
        ox2 = ox + (1000 - fw) / 2
        dd.rounded_rectangle((ox2, oy + 6, ox2 + fw, oy + 72), 22, fill=(0, 0, 0, 90))
        dd.rounded_rectangle((ox2, oy, ox2 + fw, oy + 66), 22, fill=YEL + (255,), outline=(255, 255, 255, 255), width=4)
        txt(dd, (ox2 + fw / 2, oy + 33), label, font(40), INK, 'mm')
    panel(lay, (460, 104, 1460, 170), b, ap)

INTRO_LOGOS = ['USA', 'KOR', 'JPN', 'DNK', 'ESP', 'ITA']
T_FLY = wt('h2', 'sorprend') - 0.6
HOOK_OFF = {'USA': (40, 10), 'KOR': (-130, -30), 'JPN': (-20, 85), 'DNK': (-150, -25), 'ESP': (-120, 35), 'ITA': (115, 45)}
T_TEASE = wt('h4', 'histor') - 0.1
TEASE = [('AUT', 'Red Bull', '¿DE TAILANDIA?'), ('KOR', 'Samsung', '¿VENDÍA PESCADO?'), ('HAAGEN', 'Häagen-Dazs', '¿DANESA?')]
def intro_pos(i, t, cam, x_row):
    """posición del logo i del gancho: fila arriba -> vuela a su país"""
    u = ease((t - T_FLY - 0.18 * i) / 0.9)
    x0, y0 = x_row, 200
    x1, y1 = label_scr(INTRO_LOGOS[i], cam)
    ox_, oy_ = HOOK_OFF[INTRO_LOGOS[i]]; x1, y1 = x1 + ox_, y1 + oy_
    x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u - math.sin(math.pi * u) * 140
    return x, y, u
COBY = {c['iso']: c for c in CT}
def hud(t, base, cam, cur):
    # ---------- introducción
    a_in = 1 - ease((t - T_VAMOS + 0.1) / 0.45)
    if a_in > 0.01:
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        xs = []; tot = 0
        hh = 104
        while True:
            cards = [brand_card(COBY[k], hh, 'F') for k in INTRO_LOGOS]
            tot = sum(c.width for c in cards) + 26 * (len(cards) - 1)
            if tot <= 1560 or hh < 50: break
            hh -= 6
        x = 960 - tot / 2
        for i, im in enumerate(cards):
            ap = back((t - 0.15 - 0.1 * i) / 0.4)
            if ap > 0:
                px, py, u = intro_pos(i, t, cam, x + im.width / 2)
                bob = math.sin(t * 2.2 + i * 1.1) * 5 * (1 - u)
                rot = math.sin(t * 1.3 + i) * 3 * (1 - u)
                h2 = hh + (70 - hh) * u
                im1 = brand_card(COBY[INTRO_LOGOS[i]], h2, 'F') if u > 0 else im
                im2 = im1.rotate(rot, Image.BICUBIC, expand=True) if abs(rot) > 0.05 else im1
                land = math.sin(math.pi * min(1, max(0, (t - T_FLY - 0.18 * i - 0.9) / 0.3))) * 0.18
                sc = max(0.01, ap) * (1 + land); im2 = im2.resize((max(1, int(im2.width * sc)), max(1, int(im2.height * sc))), Image.LANCZOS)
                if u > 0.85 and INTRO_LOGOS[i] != 'USA':
                    cx_, cy_ = label_scr(INTRO_LOGOS[i], cam)
                    dl.line((cx_, cy_, px, py), fill=(255, 255, 255, 230), width=3)
                    dl.ellipse((cx_ - 6, cy_ - 6, cx_ + 6, cy_ + 6), fill=SEC[COBY[INTRO_LOGOS[i]]['sec']][1] + (255,), outline=(255, 255, 255, 255), width=2)
                paste_c(lay, im2, px, py + bob)
            x += im.width + 26
        y1 = 610
        txt(dl, (960, y1), '¿CUÁL ES LA MARCA', font(88), (255, 255, 255), 'mm', 8, (14, 18, 26))
        txt(dl, (960, y1 + 120), 'MÁS FAMOSA DE CADA PAÍS?', font(108), YEL, 'mm', 10, (14, 18, 26))
        for j, (key, nm, q) in enumerate(TEASE):
            ap = back((t - T_TEASE - 0.35 * j) / 0.4)
            if ap <= 0: continue
            def tz(l, ox, oy, key=key, nm=nm, q=q):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 520, 96, DARK, YEL, 4, 20)
                im = brand_card(COBY[key], 70, 'F') if key in COBY else logo_card(key, 70, nm)
                if im.width > 180: im = logo_card(key, int(70 * 180 / im.width), nm)
                l.alpha_composite(im, (ox + 14, oy + 48 - im.height // 2))
                txt(dd, (ox + 500, oy + 48), q, font(30 if len(q) < 14 else 27), (255, 255, 255), 'rm')
            panel(lay, (960 + (j - 1) * 560 - 260, 840, 960 + (j - 1) * 560 + 260, 936), tz, ap)
        for i, k in enumerate(SEC_ORDER):
            ap = back((t - T_LEG[i]) / 0.38) * (1 - ease((t - T_TEASE + 0.4) / 0.35))
            if ap <= 0.01: continue
            name, col = SEC[k]; x = 960 + (i - 2) * 345
            def lg(l, ox, oy, name=name, col=col, ex=SEC_EX[k]):
                dd = ImageDraw.Draw(l)
                dd.rounded_rectangle((ox, oy + 5, ox + 320, oy + 85), 16, fill=(0, 0, 0, 80))
                dd.rounded_rectangle((ox, oy, ox + 320, oy + 80), 16, fill=col + (255,), outline=(255, 255, 255), width=3)
                txt(dd, (ox + 160, oy + 30), name, font(30), (255, 255, 255), 'mm', 3, tuple(int(c * 0.45) for c in col))
                txt(dd, (ox + 160, oy + 61), ex, font(19, 'SemiBold'), (255, 255, 255), 'mm', 2, tuple(int(c * 0.45) for c in col))
            scaled_layer(lay, lg, (x - 160, 850, x + 160, 930), max(0.01, ap) * 1.05)
        if a_in < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * a_in)))
        base.alpha_composite(lay)
    # ---------- HUD de países
    a_h = ease((t - CT[0]['t0'] + 0.45) / 0.45) * (1 - ease((t - T_END) / 0.5))
    if a_h <= 0.01: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    c = cur if cur is not None else CT[0]
    idx = c['idx']
    shadow_box(lay, (560, 22, 1360, 86), 16, DARK, 235, (255, 255, 255, 50), 2)
    # icono de etiqueta
    dl.rounded_rectangle((598, 38, 632, 66), 6, outline=(255, 255, 255), width=3); dl.ellipse((604, 47, 612, 55), fill=(255, 255, 255))
    txt(dl, (648, 50), 'LA MARCA MÁS FAMOSA DE CADA PAÍS', font(29), (255, 255, 255), 'lm')
    txt(dl, (1342, 50), f'/ {NCO}', font(21, 'SemiBold'), (200, 205, 215), 'rm')
    txt(dl, (1284, 50), str(idx + 1), font(31), YEL, 'rm')
    prog = (idx + ease((t - c['t0']) / 0.5)) / NCO
    dl.rounded_rectangle((648, 72, 1342, 77), 3, fill=(255, 255, 255, 40))
    dl.rounded_rectangle((648, 72, 648 + max(6, 694 * min(1, prog)), 77), 3, fill=YEL + (255,))
    lay_main, dl_main = lay, dl
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    sl = ease((t - c['t0'] + 0.2) / 0.4)
    for j in range(-1, 7):
        k = idx + j
        if k < 0 or k >= NCO: continue
        y = 112 + (j + (1 - sl)) * 50
        if y < 90 or y > 112 + 6 * 50: continue
        al = 1.0 if j >= 0 else max(0.0, 1 - sl)
        if j == 6: al = sl
        cur_row = (j == 0)
        fill = CREAM if cur_row else DARK
        a8 = int(245 * al) if cur_row else int(215 * al)
        dl.rounded_rectangle((1620, y, 1890, y + 42), 10, fill=fill + (a8,), outline=(255, 255, 255, int(60 * al)), width=2)
        fl = flag_small(CT[k]['iso2'], 38, 28, 4)
        if al < 1: fl = fl.copy(); fl.putalpha(fl.getchannel('A').point(lambda v: int(v * al)))
        lay.alpha_composite(fl, (1632, int(y + 7)))
        nm = CT[k]['name'].upper(); fsz = 21
        while fsz > 12 and font(fsz).getlength(nm) > 175: fsz -= 1
        txt(dl, (1680, y + 21), nm, font(fsz), (INK if cur_row else (255, 255, 255)) + (int(255 * al),), 'lm')
        if cur_row: dl.ellipse((1862, y + 13, 1878, y + 29), fill=(70, 190, 90, 255), outline=(255, 255, 255, 255), width=2)
    counts = {k: 0 for k in SEC_ORDER}; pops = {k: -9.0 for k in SEC_ORDER}
    for x in CT:
        if t >= x['pill']: counts[x['wsec']] += 1; pops[x['wsec']] = x['pill']
    for i, k in enumerate(SEC_ORDER):
        name, col = SEC[k]
        x0 = 18 + i * 92; y0 = 958
        sc = 1 + 0.25 * math.sin(math.pi * min(1, max(0, (t - pops[k]) / 0.35)))
        def box(l, ox, oy, k=k, col=col):
            dd = ImageDraw.Draw(l)
            dd.rounded_rectangle((ox, oy + 5, ox + 84, oy + 101), 14, fill=(0, 0, 0, 80))
            dd.rounded_rectangle((ox, oy, ox + 84, oy + 96), 14, fill=CREAM + (255,), outline=col + (255,), width=4)
            txt(dd, (ox + 42, oy + 40), str(counts[k]), font(44), tuple(int(v * 0.85) for v in col), 'mm', 2, (40, 30, 20))
            txt(dd, (ox + 42, oy + 79), SEC_SHORT[k], font(14), (70, 70, 80), 'mm')
        scaled_layer(lay, box, (x0, y0, x0 + 84, y0 + 96), sc)
    pc = back((t - c['t0'] + 0.05) / 0.35)
    def card(l, ox, oy, c=c):
        dd = ImageDraw.Draw(l)
        dd.rounded_rectangle((ox, oy + 6, ox + 900, oy + 98), 18, fill=(0, 0, 0, 90))
        dd.rounded_rectangle((ox, oy, ox + 900, oy + 92), 18, fill=CREAM + (255,), outline=(255, 255, 255, 255), width=3)
        fl = flag_small(c['iso2'], 84, 63, 6)
        dd.rounded_rectangle((ox + 16, oy + 12, ox + 106, oy + 81), 8, fill=(255, 255, 255, 255), outline=(30, 30, 36, 255), width=2)
        l.alpha_composite(fl, (ox + 19, oy + 15))
        nm = c['name'].upper(); fsz = 38
        while fsz > 22 and font(fsz).getlength(nm) > 400: fsz -= 1
        txt(dd, (ox + 124, oy + 34), nm, font(fsz), INK, 'lm')
        if t >= c['pill']:
            name, col = SEC[c['wsec']]
            lab = c['kind'] if c['vbrand'] is None else (('MÁS FAMOSA · ' + c['kind']) if c['win'] == 'F' else ('MÁS VALIOSA · ' + name))
            fs_ = 24
            while fs_ > 15 and font(fs_, 'SemiBold').getlength(lab) > 440: fs_ -= 1
            txt(dd, (ox + 126, oy + 70), lab, font(fs_, 'SemiBold'), tuple(int(v * 0.8) for v in col), 'lm')
            ap = back((t - c['pill'] + 0.05) / 0.3)
            im = brand_card(c, 74)
            if im.width > 330: im = brand_card(c, int(74 * 330 / im.width))
            im = im.resize((max(1, int(im.width * max(0.01, ap))), max(1, int(im.height * max(0.01, ap)))), Image.LANCZOS)
            paste_c(l, im, ox + 885 - 170, oy + 46)
        else:
            txt(dd, (ox + 126, oy + 70), '¿LA MÁS FAMOSA O LA MÁS VALIOSA?' if c['vbrand'] else 'MARCA MÁS FAMOSA…', font(22, 'SemiBold'), (140, 140, 150), 'lm')
            dd.rounded_rectangle((ox + 790, oy + 26, ox + 860, oy + 66), 12, fill=(225, 220, 205, 255), outline=(150, 145, 135, 255), width=2)
            for q in range(3):
                ph = (t * 3 + q * 0.33) % 1
                dd.ellipse((ox + 806 + q * 16 - 4, oy + 46 - 4 - 3 * math.sin(ph * math.pi), ox + 806 + q * 16 + 4, oy + 46 + 4 - 3 * math.sin(ph * math.pi)), fill=(90, 90, 100, 255))
    scaled_layer(lay, card, (530, 966, 1430, 1058), 0.85 + 0.15 * min(1, pc) if pc < 1 else 1.0)
    # se oculta durante escenas especiales y grupos
    a_sp = 0.0
    for x in (sp_at(t), gr_at(t), bu_at(t)):
        if x: a_sp = max(a_sp, ease((t - x['t0'] + 0.3) / 0.35) * (1 - ease((t - x['t1']) / 0.35)))
    if a_sp > 0.01: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * (1 - a_sp))))
    lay_main.alpha_composite(lay); lay, dl = lay_main, dl_main
    for x in CT:
        if x['newreg'] and x is not CT[0] and x['t0'] - 1.0 <= t <= x['t0'] + 1.8:
            ap = back((t - x['t0'] + 1.0) / 0.4) * (1 - ease((t - x['t0'] - 1.4) / 0.4))
            if ap > 0.01:
                def rg(l, ox, oy, nm=x['region']):
                    dd = ImageDraw.Draw(l); fw = font(46).getlength(nm) + 80
                    ox2 = ox + (600 - fw) / 2
                    dd.rounded_rectangle((ox2, oy + 6, ox2 + fw, oy + 82), 22, fill=(0, 0, 0, 90))
                    dd.rounded_rectangle((ox2, oy, ox2 + fw, oy + 76), 22, fill=YEL + (255,), outline=(255, 255, 255, 255), width=4)
                    txt(dd, (ox2 + fw / 2, oy + 38), nm, font(46), INK, 'mm')
                scaled_layer(lay, rg, (660, 110, 1260, 186), ap)
    if a_h < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * a_h)))
    base.alpha_composite(lay)

def country_screen(iso, cam):
    cx, cy, w = cam; s = w / W; b = mbox(iso)
    return ((b[0] - cx) / s + W / 2, (b[1] - cy) / s + H / 2, (b[2] - cx) / s + W / 2, (b[3] - cy) / s + H / 2)
def bubble(base, text_words, t, anchor, side=1):
    shown = [w['w'] for w in text_words if t >= w['s'] - 0.05]
    if not shown: return
    f = font(34)
    full = ' '.join(w['w'] for w in text_words)
    lines, cur = [], ''
    for wd in full.split():
        if f.getlength((cur + ' ' + wd).strip()) > 470: lines.append(cur); cur = wd
        else: cur = (cur + ' ' + wd).strip()
    lines.append(cur)
    bw = int(max(f.getlength(x) for x in lines)) + 48; bh = 50 * len(lines) + 26
    ax, ay = anchor
    if ax + 70 + bw > W - 330: side = -1
    bx = ax + 70 if side > 0 else ax - 70 - bw; by = ay - bh - 60
    bx = min(max(20, bx), W - 320 - bw); by = max(105, by)
    d = ImageDraw.Draw(base)
    d.rounded_rectangle((bx + 4, by + 7, bx + bw + 4, by + bh + 7), 20, fill=(0, 0, 0, 70))
    tx = bx + (40 if side > 0 else bw - 40)
    d.polygon([(tx - 18, by + bh - 3), (tx + 18, by + bh - 3), (ax, ay - 18)], fill=(255, 255, 255, 255), outline=(20, 20, 24, 255))
    d.rounded_rectangle((bx, by, bx + bw, by + bh), 20, fill=(255, 255, 255, 255), outline=(20, 20, 24, 255), width=4)
    d.polygon([(tx - 15, by + bh - 6), (tx + 15, by + bh - 6), (ax + (tx - ax) * 0.1, ay - 22)], fill=(255, 255, 255, 255))
    n = len(shown); k = 0
    for i, ln in enumerate(lines):
        ws = ln.split(); vis = ' '.join(ws[:max(0, n - k)]); k += len(ws)
        if vis: txt(d, (bx + 24, by + 18 + i * 50), vis, f, INK)

# ------------------------------------------------------------------ fotograma
def tiny(iso, cam):
    x0, y0, x1, y1 = country_screen(iso, cam)
    return max(x1 - x0, y1 - y0) < 90
def label_scr(iso, cam):
    lx, ly = G[iso]['label']; return to_scr(lx, ly, cam)
ALLISO = [k for k in G if k in G and G[k].get('simp')]
def frame(t):
    cam = cam_at(t); s = cam[2] / W
    img = map_frame(*cam).astype(np.float32)
    cur = None
    for c in CT:
        if c['kind_'] == 'c' and t >= c['t0'] - 0.12: cur = c
    sp = sp_at(t); gr = gr_at(t); bu = bu_at(t)
    # ya revisados: color del sector
    colL = np.zeros((H, W, 3), np.uint8); mskL = np.zeros((H, W), np.uint8); edges = []
    fading = []
    for c in CT:
        if t < c['t1'] - 0.35: continue
        if not on_screen(c['iso'], cam): continue
        a_cat = ease((t - c['t1'] + 0.35) / 0.45)
        P = poly_screen(c['iso'], cam)
        if a_cat < 0.999: fading.append((c, P, a_cat)); continue
        flat = [r for p_ in P for r in p_]
        if flat:
            cv2.fillPoly(colL, flat, SEC[c['wsec']][1], lineType=cv2.LINE_8, shift=3)
            cv2.fillPoly(mskL, flat, 255, lineType=cv2.LINE_AA, shift=3)
            edges += flat
    for g in GR:   # grupos sin marca ya vistos: gris
        if t < g['t0'] + 0.2: continue
        a_g = ease((t - g['t0'] - 0.2) / 0.6)
        for iso in g['isos']:
            if not on_screen(iso, cam): continue
            flat = [r for p_ in poly_screen(iso, cam) for r in p_]
            if flat:
                cv2.fillPoly(colL, flat, GREY, lineType=cv2.LINE_8, shift=3)
                cv2.fillPoly(mskL, flat, int(255 * a_g), lineType=cv2.LINE_AA, shift=3)
                edges += flat
    if edges:
        colL = cv2.dilate(colL, np.ones((3, 3), np.uint8))
        m = mskL.astype(np.float32)[..., None] / 255 * 0.58
        img = img * (1 - m) + colL.astype(np.float32) * m
        lay = np.zeros((H, W), np.uint8); cv2.polylines(lay, edges, True, 255, 1, lineType=cv2.LINE_AA, shift=3)
        g_ = cv2.GaussianBlur(lay, (0, 0), 4).astype(np.float32)[..., None] / 255 * 0.22
        a = lay.astype(np.float32)[..., None] / 255 * 0.8
        img = img * (1 - g_) + 255 * g_; img = img * (1 - a) + 255 * a
    for c, P, a_cat in fading:
        M = mask_of(P); m = M.astype(np.float32)[..., None] / 255 * 0.58 * a_cat
        img = img * (1 - m) + np.array(SEC[c['wsec']][1], np.float32) * m
        stroke(img, P, (255, 255, 255), 1.6, 0.85 * a_cat, 0.25 * a_cat)
    if t < T_VAMOS + 0.6:   # gancho: los países de los logos se pintan al aterrizar
        a_out = 1 - ease((t - T_VAMOS + 0.1) / 0.5)
        for i, iso in enumerate(INTRO_LOGOS):
            a = ease((t - T_FLY - 0.18 * i - 0.75) / 0.35) * a_out
            if a > 0.01: fill_many(img, [iso], cam, SEC[COBY[iso]['sec']][1], 0.6 * a, edge=a)
    sp_faces = []
    if gr:   # grupo actual: resaltado
        fade = ease((t - gr['t0'] + 0.3) / 0.4) * (1 - ease((t - gr['t1']) / 0.4))
        fill_many(img, gr['isos'], cam, (255, 255, 255), (0.16 + 0.08 * math.sin(t * 5)) * fade, edge=fade)
    if sp: sp_faces = special_map(t, sp, img, cam)
    act = None
    if bu:   # ráfaga: banderas de los países que aún no han salido
        for c in CT:
            if c['kind_'] != 'cb' or c['iso'] not in bu['isos'] or not on_screen(c['iso'], cam): continue
            a = ease((t - bu['t0'] - 0.2) / 0.4) * (1 - ease((t - c['pill'] + 0.1) / 0.3))
            if a > 0.01:
                P = poly_screen(c['iso'], cam); M = mask_of(P)
                flag_fill(img, c['iso'], cam, a, M); stroke(img, P, (255, 255, 255), 1.8, a, 0.4 * a)
    for c in CT:
        if c['kind_'] != 'c': continue
        if t < c['t0'] - 0.25: continue
        if t > c['t1'] + 0.2 or not on_screen(c['iso'], cam): continue
        a_flag = ease((t - c['t0'] + 0.2) / 0.35) * (1 - ease((t - c['t1'] + 0.35) / 0.45))
        if a_flag > 0.01:
            P = poly_screen(c['iso'], cam); M = mask_of(P)
            flag_fill(img, c['iso'], cam, a_flag, M)
            stroke(img, P, (15, 18, 24), 5, 0.55 * a_flag)
            stroke(img, P, (255, 255, 255), 2.2, a_flag, 0.6 * a_flag)
            act = (c, a_flag, P)
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
    # logos de los países ya revisados (pegatinas sobre el mapa)
    hs = min(48, max(15, 95 / s))
    a_logos = 1 - 0.6 * ease((t - T_END) / 0.6) if t < T_E1 else 1.0
    for c in CT:
        if c['t1'] > t or (act and act[0] is c): continue
        if not on_screen(c['iso'], cam, 50): continue
        x, y = label_scr(c['iso'], cam)
        u = ease((t - c['t1'] + 0.1) / 0.4)
        h = hs if u >= 1 else 110 + (hs - 110) * u
        im = brand_card(c, h)
        paste_c(base, im, x, y, a_logos * (0.95 if u >= 1 else 1))
    if gr:
        fade = ease((t - gr['t0'] + 0.3) / 0.4) * (1 - ease((t - gr['t1']) / 0.4))
        d0 = ImageDraw.Draw(base)
        for j, iso in enumerate(gr['isos']):
            if not on_screen(iso, cam, 0): continue
            x, y = label_scr(iso, cam); ap = back((t - gr['t0'] - 0.04 * j) / 0.35) * fade
            if ap <= 0.01: continue
            r = 17 * max(0.01, ap)
            d0.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 235), outline=(25, 25, 30, 255), width=3)
            txt(d0, (x, y + 1), '?', font(max(8, int(26 * ap))), (90, 95, 110), 'mm')
    if act:
        c, a, P = act
        x0, y0, x1, y1 = country_screen(c['iso'], cam)
        fx, fy = label_scr(c['iso'], cam)
        if c['iso'] == 'USA': fx, fy = (x0 + x1) / 2 - 40, (y0 + y1) / 2 + 10
        talk = 0.0; tk = c['talk']
        if tk and tk['t0'] <= t <= tk['t1']: talk = min(1.0, vox_env(t) * 9)
        lk = (0.6, -0.2) if (tk and tk['t0'] - 0.3 <= t <= tk['t1'] + 0.5) else (0.25 * math.sin(t * 0.9), 0.1)
        fl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        pa = back((t - c['t0'] + 0.1) / 0.45)
        if tiny(c['iso'], cam):
            dfl = ImageDraw.Draw(fl)
            rr = 26 + 6 * math.sin(t * 4)
            dfl.ellipse((fx - rr, fy - rr, fx + rr, fy + rr), outline=(255, 255, 255, 255), width=4)
            dfl.ellipse((fx - rr - 4, fy - rr - 4, fx + rr + 4, fy + rr + 4), outline=(15, 18, 24, 160), width=2)
            bx, by = fx + 150, fy - 120
            if bx > 1450: bx = fx - 150
            if by < 200: by = fy + 120
            dfl.line((fx + (bx - fx) * 0.2, fy + (by - fy) * 0.2, bx - (bx - fx) * 0.35, by - (by - fy) * 0.35), fill=(255, 255, 255, 255), width=4)
            R0 = 62 * max(0.01, pa)
            ball = countryball(c['iso2'], max(4, int(R0)))
            fl.alpha_composite(ball, (int(bx - ball.width / 2), int(by - ball.height / 2)))
            face(fl, bx, by - R0 * 0.05, R0 * 0.36, t, talk=talk, look=lk, blink_seed=c['idx'] * 1.3)
            fx, fy, R, y0, x0, x1 = bx, by, R0 * 0.5, by - R0 - 10, bx - R0, bx + R0
            lgx, lgy = bx, by + R0 + 70
        else:
            R = max(14, min(46, 0.09 * min(x1 - x0, y1 - y0)))
            face(fl, fx, fy, R * max(0.01, pa), t, talk=talk, look=lk, blink_seed=c['idx'] * 1.3)
            lgx, lgy = fx, fy + R * 1.9 + 62
        if a < 1: fl.putalpha(fl.getchannel('A').point(lambda v: int(v * a)))
        base.alpha_composite(fl)
        # logo grande sobre el país
        if t >= c['pill'] - 0.08:
            ap = back((t - c['pill'] + 0.08) / 0.32)
            u = ease((t - c['t1'] + 0.1) / 0.4)
            h = (118 if u <= 0 else 118 + (hs - 118) * u) * max(0.01, ap)
            im = brand_card(c, h)
            lgx = min(max(lgx, im.width / 2 + 20), 1590 - im.width / 2); lgy = min(max(lgy, 150), 900)
            paste_c(base, im, lgx, lgy)
        d = ImageDraw.Draw(base)
        f = font(24); tw = f.getlength(c['name'].upper()) + 30
        lx0 = min(max(20, (x0 + x1) / 2 - tw / 2), 1600 - tw); ly0 = max(100, y0 - 50)
        al = int(255 * a)
        d.rounded_rectangle((lx0, ly0, lx0 + tw, ly0 + 38), 10, fill=DARK + (int(235 * a),), outline=(255, 255, 255, int(90 * a)), width=2)
        txt(d, (lx0 + tw / 2, ly0 + 19), c['name'].upper(), f, (255, 255, 255, al), 'mm')
        if tk and tk['t0'] - 0.05 <= t <= min(tk['t1'] + 0.7, c['t1'] - 0.5):
            bubble(base, script_words(tk['id']), t, (fx + R * 1.2, fy - R * 0.9))
    for iso, a, tt, mood in sp_faces:
        x0, y0, x1, y1 = country_screen(iso, cam)
        fx, fy = label_scr(iso, cam)
        R_ = max(14, min(40, 0.09 * min(x1 - x0, y1 - y0)))
        fl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        talk = 0.0
        if sp and 'c_' + sp['id'] in L and iso == 'PRK':
            tk = L['c_' + sp['id']]
            if tk['t0'] <= t <= tk['t1']: talk = min(1.0, vox_env(t) * 9)
        face(fl, fx, fy, R_ * max(0.01, back((t - tt) / 0.45)), t, talk=talk, look=(0.3 * math.sin(t), 0.1), blink_seed=len(iso), mood=mood)
        if a < 1: fl.putalpha(fl.getchannel('A').point(lambda v: int(v * a)))
        base.alpha_composite(fl)
        if sp and iso == 'PRK' and 'c_' + sp['id'] in L:
            tk = L['c_' + sp['id']]
            if tk['t0'] - 0.05 <= t <= tk['t1'] + 0.8:
                bubble(base, script_words(tk['id']), t, (fx - R_ * 1.2, fy - R_ * 0.9), side=-1)
    hud(t, base, cam, cur)
    roulette_hud(t, base, cam)
    burst_hud(t, base, cam)
    special_hud(t, base, cam)
    group_hud(t, base)
    ending(t, base)
    return np.asarray(base.convert('RGB'))


# ------------------------------------------------------------------ ruleta
PEGS = 16
def spin_angle(c, t):
    """ángulo de la ruleta (grados). El puntero está arriba (270). Mitad famosa = [θ, θ+180)."""
    import random
    rnd = random.Random(hash(c['iso']) & 0xffff)
    end = (180.0 if c['win'] == 'F' else 0.0) + rnd.uniform(-55, 55)
    D = 360.0 * (3 if c['kind_'] == 'c' else 4) + rnd.uniform(0, 180)
    s0, s1 = c['spin0'], c['spin1']
    if t <= s0: return end + D
    if t >= s1: return end
    u = (t - s0) / (s1 - s0)
    return end + D * (1 - u) ** 3
def spin_ticks(c):
    """momentos en que una clavija pasa por el puntero (para el sonido)"""
    out = []; s0, s1 = c['spin0'], c['spin1']; prev = None; t = s0
    while t <= s1:
        k = int(spin_angle(c, t) // (360 / PEGS))
        if prev is not None and k != prev: out.append(t)
        prev = k; t += 1 / 240
    return out
@lru_cache(512)
def wheel_base(iso, R, mini):
    c = COBY[iso]; S2 = 2; Rs = R * S2
    size = 2 * Rs + 24 * S2
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx = cy = size / 2
    d.ellipse((cx - Rs + 6 * S2, cy - Rs + 10 * S2, cx + Rs + 6 * S2, cy + Rs + 10 * S2), fill=(0, 0, 0, 90))
    return im
def draw_wheel(base, c, cx, cy, R, theta, alpha=1.0, mini=False, glow=0.0):
    S2 = 2; Rs = int(R * S2); size = 2 * Rs + 30 * S2
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im); o = size / 2
    d.ellipse((o - Rs + 5 * S2, o - Rs + 9 * S2, o + Rs + 5 * S2, o + Rs + 9 * S2), fill=(0, 0, 0, 85))
    cf = tuple(min(255, int(v * 0.55 + 255 * 0.45)) for v in SEC[c['sec']][1])
    cv_ = tuple(min(255, int(v * 0.55 + 255 * 0.45)) for v in SEC[c['vsec'] or c['sec']][1])
    box = (o - Rs, o - Rs, o + Rs, o + Rs)
    d.pieslice(box, theta, theta + 180, fill=cf + (255,))
    d.pieslice(box, theta + 180, theta + 360, fill=cv_ + (255,))
    d.ellipse(box, outline=(20, 22, 28, 255), width=max(3, int(Rs * 0.05)))
    for k in range(PEGS):
        a = math.radians(theta + k * 360 / PEGS); pr = Rs * 0.9
        px, py = o + pr * math.cos(a), o + pr * math.sin(a); r_ = max(2, Rs * 0.035)
        d.ellipse((px - r_, py - r_, px + r_, py + r_), fill=(255, 255, 255, 255), outline=(20, 22, 28, 255))
    # separador
    for a0 in (theta, theta + 180):
        a = math.radians(a0); d.line((o, o, o + Rs * 0.86 * math.cos(a), o + Rs * 0.86 * math.sin(a)), fill=(255, 255, 255, 255), width=max(2, int(Rs * 0.025)))
    lh = int(R * (0.36 if mini else 0.30))
    for k, (which, lab) in enumerate((('F', 'FAMOSA'), ('V', 'VALIOSA'))):
        a = math.radians(theta + 90 + 180 * k); pr = Rs * 0.5
        lx, ly = o + pr * math.cos(a), o + pr * math.sin(a)
        card = brand_card(c, lh * S2, which)
        mw = Rs * (0.8 if mini else 0.72)
        if card.width > mw: card = card.resize((max(1, int(mw)), max(1, int(card.height * mw / card.width))), Image.LANCZOS)
        im.alpha_composite(card, (int(lx - card.width / 2), int(ly - card.height / 2)))
        if not mini:
            f = font(int(13 * S2 * R / 120 + 8)); txt(d, (lx, ly + card.height / 2 + 14 * S2), lab, f, (30, 32, 40), 'mm', 2, (255, 255, 255))
    hr = Rs * 0.13
    d.ellipse((o - hr, o - hr, o + hr, o + hr), fill=(255, 206, 40, 255), outline=(20, 22, 28, 255), width=max(2, int(Rs * 0.03)))
    # puntero arriba
    pw = Rs * 0.16
    d.polygon([(o - pw, o - Rs - pw * 0.9), (o + pw, o - Rs - pw * 0.9), (o, o - Rs + pw * 1.1)], fill=(228, 32, 40, 255), outline=(20, 22, 28, 255))
    im = im.resize((size // S2, size // S2), Image.LANCZOS)
    if glow > 0:
        g = Image.new('RGBA', im.size, (0, 0, 0, 0)); dg = ImageDraw.Draw(g); q = im.width / 2
        dg.ellipse((q - R - 10, q - R - 10, q + R + 10, q + R + 10), outline=(255, 230, 80, int(220 * glow)), width=8)
        g = g.filter(ImageFilter.GaussianBlur(6)); g.alpha_composite(im); im = g
    if alpha < 0.999: im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
def roulette_hud(t, base, cam):
    c = None
    for x in CT:
        if x['kind_'] == 'c' and x['vbrand'] and x['t0'] - 0.1 <= t <= x['pill'] + 1.2: c = x
    if c is None: return
    ap = back((t - c['t0'] - 0.25) / 0.4)
    out = ease((t - c['pill'] - 0.75) / 0.4)
    if ap <= 0 or out >= 1: return
    sc = max(0.01, ap) * (1 - 0.6 * out)
    R = 175 * sc
    th = spin_angle(c, t)
    glow = math.sin(math.pi * min(1, max(0, (t - c['pill']) / 0.7))) if t >= c['pill'] else 0
    draw_wheel(base, c, 1360, 540, max(10, R), th, 1 - out, glow=glow)
    if t >= c['pill'] - 0.02:
        a = back((t - c['pill']) / 0.3) * (1 - out)
        if a > 0.01:
            def wl(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 300, 56, DARK, YEL, 4, 16)
                txt(dd, (ox + 150, oy + 28), '¡' + ('MÁS FAMOSA' if c['win'] == 'F' else 'MÁS VALIOSA') + '!', font(30), YEL, 'mm')
            panel(base, (1210, 300, 1510, 356), wl, a)
def burst_hud(t, base, cam):
    b = bu_at(t)
    if not b: return
    fade = ease((t - b['t0'] + 0.3) / 0.4) * (1 - ease((t - b['t1']) / 0.4))
    if fade <= 0.01: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    badge(lay, t, b['t0'], '¡RÁFAGA DE RULETAS!')
    mem = [COBY[i] for i in b['isos']]; n = len(mem)
    cols = n if n <= 5 else (n + 1) // 2; rows = (n + cols - 1) // cols
    cw, ch = 320, 236
    x0 = 960 - cols * cw / 2; y0 = 1050 - rows * ch
    d0 = ImageDraw.Draw(lay)
    d0.rounded_rectangle((x0 - 20, y0 - 16, x0 + cols * cw + 20, 1060), 30, fill=(17, 22, 30, 238), outline=(255, 255, 255, 60), width=2)
    for j, c in enumerate(mem):
        r_, k_ = divmod(j, cols)
        rowc = cols if r_ < rows - 1 else n - cols * (rows - 1)
        cx = 960 - rowc * cw / 2 + cw * (k_ + 0.5); cy = y0 + ch * r_ + 132
        ap = back((t - b['t0'] - 0.2 - 0.06 * j) / 0.35)
        if ap <= 0: continue
        lay.alpha_composite(flag_small(c['iso2'], 40, 30, 4), (int(cx - 125), int(cy - 118)))
        nm = c['name'].upper(); fs = 22
        while fs > 12 and font(fs).getlength(nm) > 200: fs -= 1
        txt(d0, (cx - 78, cy - 103), nm, font(fs), (255, 255, 255), 'lm')
        if t < c['pill']:
            if c['vbrand']: draw_wheel(lay, c, cx, cy + 6, max(8, 74 * ap), spin_angle(c, t), 1.0, mini=True)
            else:
                im = brand_card(c, 60); paste_c(lay, im, cx, cy + 6)
                txt(d0, (cx, cy + 58), 'SIN RULETA', font(18), YEL, 'mm')
        else:
            a = back((t - c['pill']) / 0.3)
            im = brand_card(c, int(70 * max(0.01, a)))
            if im.width > 280: im = brand_card(c, int(70 * 280 / im.width * max(0.01, a)))
            paste_c(lay, im, cx, cy + 6)
            name, col = SEC[c['wsec']]
            if c['vbrand']: txt(d0, (cx, cy + 62), 'MÁS FAMOSA' if c['win'] == 'F' else 'MÁS VALIOSA', font(18), YEL, 'mm')
    if fade < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * fade)))
    base.alpha_composite(lay)

# ------------------------------------------------------------------ escenas especiales
RUM = ['CUB', 'HTI', 'BRB', 'NIC', 'GUY']
QUIZ = [('HAAGEN', 'Häagen-Dazs', 'USA', 'spCb', 'estados'), ('PANDORA', 'Pandora', 'DNK', 'spCc', 'dan'), ('FILA', 'Fila', 'ITA', 'spCc', 'ital')]
OWN = [('GBR', 'Rolls-Royce', 'GBR', 'BMW', 'DEU', 'rolls'), ('VOLVO', 'Volvo', 'SWE', 'GEELY', 'CHN', 'volvo'), ('JAGUAR', 'Jaguar', 'GBR', 'IND', 'IND', 'jaguar')]
ORIG = [('FIN', 'NOKIA', 'PAPEL Y BOTAS DE GOMA', 'nokia'), ('KOR', 'SAMSUNG', 'PESCADO SECO', 'samsung'), ('JPN', 'TOYOTA', 'TELARES', 'toyota'), ('NINTENDO', 'NINTENDO', 'CARTAS', 'nintendo')]
RANK = [('APPLE', 'Apple', 'us', '514,6'), ('MICROSOFT', 'Microsoft', 'us', '443,7'), ('GOOGLE', 'Google', 'us', '389,3'), ('AMAZON', 'Amazon', 'us', '351,8'),
        ('KOR', 'Samsung', 'kr', '105,2'), ('NVIDIA', 'Nvidia', 'us', '74,0'), ('INSTAGRAM', 'Instagram', 'us', '65,5'), ('USA', 'Coca-Cola', 'us', '60,3'),
        ('JPN', 'Toyota', 'jp', '59,5'), ('YOUTUBE', 'YouTube', 'us', '58,9')]
BERMUDA = ee.to_px(-64.75, 32.3); HERZO = ee.to_px(10.88, 49.57)
def lcard(key, h, text=None):
    c = COBY.get(key)
    if c and key not in ('KOR', 'JPN', 'FIN', 'GBR') or (c and logo_src(key) is not None and text is None): return brand_card(c, h)
    return logo_card(key, h, text, (40, 40, 50))
def sp_times(sp):
    ids = sp['ids']; ty = sp['type']
    if ty == 'coke': return {'CUB': wt(ids[1], 'cuba'), 'PRK': wt(ids[1], 'corea')}
    if ty == 'quiz': return {iso: wt(lid, w) for _, _, iso, lid, w in QUIZ} | {'KOR': wt('spCc', 'corea')}
    if ty == 'owners': return {o: wt(ids[1], w) for _, _, _, _, o, w in OWN}
    if ty == 'redbull': return {'THA': L[ids[0]]['t0'] + 0.3, 'AUT': wt(ids[1], 'austria', k=1)}
    if ty == 'origins': return {iso: wt(ids[1], w) for iso, _, _, w in ORIG if iso in G}
    if ty == 'rum': return {iso: L[ids[0]]['t0'] + 0.25 * j for j, iso in enumerate(RUM)}
    if ty == 'versus': return {'DEU': L[ids[0]]['t0']}
    if ty == 'rank': return {'USA': L[ids[2]]['t0']}
    return {}
def special_map(t, sp, img, cam):
    fade = ease((t - sp['t0'] + 0.3) / 0.4) * (1 - ease((t - sp['t1']) / 0.4))
    ty, ids = sp['type'], sp['ids']; faces = []
    if ty == 'coke':
        a = fade * ease((t - L[ids[0]]['t0']) / 0.8)
        fill_many(img, [k for k in ALLISO if k not in ('CUB', 'PRK')], cam, (228, 32, 40), 0.42 * a)
    if ty == 'rank':
        a = fade * ease((t - L[ids[2]]['t0']) / 0.5)
        fill_many(img, ['USA'], cam, (60, 110, 220), 0.5 * a, edge=a)
    for iso, tt in sp_times(sp).items():
        if iso not in G: continue
        a = fade * ease((t - tt) / 0.4)
        if a <= 0.01 or not on_screen(iso, cam): continue
        P = poly_screen(iso, cam); M = mask_of(P)
        flag_fill(img, iso, cam, a, M)
        stroke(img, P, (15, 18, 24), 5, 0.55 * a); stroke(img, P, (255, 230, 80), 3.0, a, 0.9 * a)
        mood = 'sad' if ty == 'coke' else 'shock' if ty in ('quiz',) else 'ok'
        if ty not in ('rank', 'rum'): faces.append((iso, a, tt, mood))
    return faces
def arrow(d, p0, p1, col, w=6, curve=0.25, u=1.0):
    (x0, y0), (x1, y1) = p0, p1
    mx, my = (x0 + x1) / 2 - (y1 - y0) * curve, (y0 + y1) / 2 + (x1 - x0) * curve
    pts = []
    for k in range(41):
        q = k / 40 * u
        pts.append(((1 - q) ** 2 * x0 + 2 * (1 - q) * q * mx + q * q * x1, (1 - q) ** 2 * y0 + 2 * (1 - q) * q * my + q * q * y1))
    d.line(pts, fill=(15, 18, 24, 200), width=w + 4, joint='curve'); d.line(pts, fill=col + (255,), width=w, joint='curve')
    if u > 0.95:
        (ax, ay), (bx, by) = pts[-3], pts[-1]; ang = math.atan2(by - ay, bx - ax)
        L_ = 26; tri = [(bx, by), (bx - L_ * math.cos(ang - 0.45), by - L_ * math.sin(ang - 0.45)), (bx - L_ * math.cos(ang + 0.45), by - L_ * math.sin(ang + 0.45))]
        d.polygon(tri, fill=col + (255,), outline=(15, 18, 24, 255))
def special_hud(t, base, cam):
    sp = sp_at(t)
    if not sp: return
    fade = ease((t - sp['t0'] + 0.3) / 0.4) * (1 - ease((t - sp['t1']) / 0.4))
    if fade <= 0.01: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    ty, ids = sp['type'], sp['ids']
    badge(lay, t, sp['t0'], {'quiz': '¿DE DÓNDE ES?', 'versus': 'HERMANOS ENEMIGOS', 'owners': '¿DE QUIÉN ES?', 'origins': 'ANTES DE SER FAMOSAS',
                             'rank': 'LAS MÁS VALIOSAS', 'redbull': 'LA COPIA MÁS FAMOSA', 'rum': 'EL CARIBE, TIERRA DE RON'}.get(ty, '¿SABÍAS QUE...?'))
    if ty == 'coke':
        def pn(l, ox, oy):
            dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 900, 130)
            im = logo_card('USA', 96, 'Coca-Cola'); l.alpha_composite(im, (ox + 20, oy + 15))
            txt(dd, (ox + 40 + im.width, oy + 45), 'SE VENDE EN MÁS DE', font(28), (95, 98, 110), 'lm')
            txt(dd, (ox + 40 + im.width, oy + 92), '200 PAÍSES Y TERRITORIOS', font(46), INK, 'lm')
        panel(lay, (510, 890, 1410, 1020), pn, ease((t - L[ids[0]]['t0'] + 0.2) / 0.35))
        tm = sp_times(sp)
        for j, (iso, f2, nm) in enumerate([('CUB', 'cu', 'CUBA'), ('PRK', 'kp', 'COREA DEL NORTE')]):
            ap = back((t - tm[iso]) / 0.35)
            if ap <= 0: continue
            def chip(l, ox, oy, f2=f2, nm=nm):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 430, 84, DARK, (228, 32, 40), 5)
                l.alpha_composite(flag_small(f2, 72, 54, 6), (ox + 16, oy + 15))
                txt(dd, (ox + 104, oy + 30), nm, font(32), (255, 255, 255), 'lm')
                txt(dd, (ox + 104, oy + 62), 'SIN COCA-COLA OFICIAL', font(20, 'SemiBold'), (255, 120, 120), 'lm')
            panel(lay, (260 + j * 950, 760, 690 + j * 950, 844), chip, ap)
    elif ty == 'rum':
        def pn(l, ox, oy):
            dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 1100, 132)
            x = ox + 24
            for j, iso in enumerate(RUM):
                ap = back((t - L[ids[0]]['t0'] - 0.25 * j) / 0.35)
                if ap <= 0: continue
                im = brand_card(COBY[iso], 80, 'F')
                if im.width > 200: im = logo_card(iso, int(80 * 200 / im.width), COBY[iso]['brand'], SEC['BEB'][1])
                im = im.resize((max(1, int(im.width * ap)), max(1, int(im.height * ap))), Image.LANCZOS)
                l.alpha_composite(im, (int(x), int(oy + 22 + (80 - im.height) / 2))); x += 212
        panel(lay, (410, 890, 1510, 1022), pn, ease((t - L[ids[0]]['t0'] + 0.2) / 0.35))
        tb = wt(ids[1], 'bacard')
        if t >= tb - 0.1:
            p0 = label_scr('CUB', cam); p1 = to_scr(*BERMUDA, cam)
            ta = wt(ids[1], 'bermud')
            if t >= ta - 0.4: arrow(dl, p0, p1, YEL, 6, -0.25, ease((t - ta + 0.4) / 0.8))
            def bc(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 520, 150, DARK, YEL, 4)
                im = logo_card('BACARDI', 70, 'Bacardí'); l.alpha_composite(im, (ox + 260 - im.width // 2, oy + 14))
                txt(dd, (ox + 260, oy + 118), 'NACIÓ EN CUBA EN 1862', font(30), (255, 255, 255), 'mm')
            panel(lay, (1250, 520, 1770, 670), bc, back((t - tb) / 0.4))
            if t >= ta:
                def bm(l, ox, oy):
                    dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 300, 56, CREAM, INK, 3, 14)
                    txt(dd, (ox + 150, oy + 28), 'SEDE: BERMUDAS', font(26), INK, 'mm')
                q = to_scr(*BERMUDA, cam)
                panel(lay, (q[0] - 150, q[1] + 30, q[0] + 150, q[1] + 86), bm, back((t - ta) / 0.4))
                dl.ellipse((q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8), fill=YEL + (255,), outline=INK + (255,), width=3)
    elif ty == 'quiz':
        tm = sp_times(sp)
        for j, (key, nm, iso, lid, w) in enumerate(QUIZ):
            tq = L['spCa']['t0'] + 0.3 if j == 0 else wt('spCc', nm.lower()[:5])
            if t < tq - 0.2: continue
            ap = back((t - tq) / 0.4)
            ans = t >= tm[iso]
            def qc(l, ox, oy, key=key, nm=nm, iso=iso, ans=ans, j=j):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 420, 290 if key == 'FILA' else 250, CREAM, YEL if ans else (255, 255, 255), 5)
                im = logo_card(key, 96, nm); l.alpha_composite(im, (ox + 210 - im.width // 2, oy + 22))
                if not ans: txt(dd, (ox + 210, oy + 190), '?', font(80), (190, 185, 170), 'mm')
                else:
                    l.alpha_composite(flag_small(G[iso]['iso2'], 84, 63, 6), (ox + 30, oy + 150))
                    txt(dd, (ox + 130, oy + 182), {'USA': 'EE. UU.', 'DNK': 'DINAMARCA', 'ITA': 'ITALIA'}[iso], font(40), INK, 'lm')
                    if key == 'FILA' and t >= tm['KOR']:
                        dd.rounded_rectangle((ox + 30, oy + 228, ox + 390, oy + 270), 12, fill=DARK + (255,))
                        l.alpha_composite(flag_small('kr', 40, 30, 4), (ox + 42, oy + 234))
                        txt(dd, (ox + 92, oy + 249), 'HOY ES DE COREA', font(24), (255, 255, 255), 'lm')
            panel(lay, (220 + j * 520, 680, 640 + j * 520, 970), qc, ap)
    elif ty == 'versus':
        def pn(l, ox, oy):
            dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 1000, 200)
            txt(dd, (ox + 500, oy + 36), 'LOS HERMANOS DASSLER', font(30), (95, 98, 110), 'mm')
            tb = wt(ids[1], 'adidas'); tp = wt(ids[1], 'puma')
            for j, (key, tt, nm) in enumerate([('ADIDAS', tb, 'ADI'), ('PUMA', tp, 'RUDOLF')]):
                ap = back((t - tt) / 0.4)
                x = ox + 250 + j * 500
                if ap <= 0:
                    txt(dd, (x, oy + 120), nm, font(56), (170, 165, 150), 'mm'); continue
                im = logo_card(key, int(110 * max(0.01, ap)), nm); l.alpha_composite(im, (int(x - im.width / 2), int(oy + 125 - im.height / 2)))
            dd.ellipse((ox + 455, oy + 80, ox + 545, oy + 170), fill=(228, 32, 40, 255), outline=(255, 255, 255, 255), width=4)
            txt(dd, (ox + 500, oy + 125), 'VS', font(40), (255, 255, 255), 'mm')
        panel(lay, (460, 820, 1460, 1020), pn, ease((t - L[ids[0]]['t0'] + 0.2) / 0.35))
        q = to_scr(*HERZO, cam); tz = wt(ids[1], 'pueblo')
        if t >= tz - 0.2:
            ap = back((t - tz + 0.2) / 0.4)
            def hz(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 360, 56, DARK, YEL, 3, 14)
                txt(dd, (ox + 180, oy + 28), 'HERZOGENAURACH', font(28), (255, 255, 255), 'mm')
            panel(lay, (q[0] - 180, q[1] - 100, q[0] + 180, q[1] - 44), hz, ap)
            dl.ellipse((q[0] - 10, q[1] - 10, q[0] + 10, q[1] + 10), fill=YEL + (255,), outline=INK + (255,), width=3)
    elif ty == 'owners':
        tm = sp_times(sp)
        for j, (k0, n0, iso0, k1, iso1, w) in enumerate(OWN):
            tt = tm[iso1]
            if t < tt - 0.2: continue
            ap = back((t - tt + 0.2) / 0.4)
            p0 = label_scr(iso0, cam); p1 = label_scr(iso1, cam)
            arrow(dl, p0, p1, YEL, 5, 0.18 if j != 1 else -0.18, ease((t - tt) / 0.7))
            def row(l, ox, oy, k0=k0, n0=n0, k1=k1, iso1=iso1, j=j):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 760, 96, CREAM, (255, 255, 255), 3, 18)
                a = logo_card(k0 if k0 != 'GBR' else 'GBR_TXT', 70, n0); l.alpha_composite(a, (ox + 20, oy + 13))
                dd.polygon([(ox + 350, oy + 38), (ox + 385, oy + 38), (ox + 385, oy + 26), (ox + 410, oy + 48), (ox + 385, oy + 70), (ox + 385, oy + 58), (ox + 350, oy + 58)], fill=INK + (255,))
                if k1 == 'IND': b = logo_card('IND', 70, 'Tata')
                else: b = logo_card(k1, 70, k1.title())
                l.alpha_composite(b, (ox + 430, oy + 13))
                l.alpha_composite(flag_small(G[iso1]['iso2'], 64, 48, 5), (ox + 680, oy + 24))
            panel(lay, (580, 730 + j * 106, 1340, 826 + j * 106), row, ap)
    elif ty == 'redbull':
        tm = sp_times(sp)
        pa, pb = label_scr('THA', cam), label_scr('AUT', cam)
        ap = back((t - tm['THA']) / 0.4)
        if ap > 0:
            im = logo_card('THA', int(96 * ap), 'Krating Daeng'); paste_c(lay, im, pa[0], pa[1] + 110)
            def y1(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 150, 50, DARK, YEL, 3, 12); txt(dd, (ox + 75, oy + 25), '1976', font(30), (255, 255, 255), 'mm')
            panel(lay, (pa[0] - 75, pa[1] + 175, pa[0] + 75, pa[1] + 225), y1, ap)
        tr = wt(ids[1], 'austr')
        if t >= tr - 0.6:
            arrow(dl, pa, pb, YEL, 7, -0.22, ease((t - tr + 0.6) / 1.1))
        ap = back((t - tm['AUT']) / 0.4)
        if ap > 0:
            im = logo_card('AUT', int(96 * ap), 'Red Bull'); paste_c(lay, im, pb[0], pb[1] - 110)
            def y2(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 150, 50, DARK, YEL, 3, 12); txt(dd, (ox + 75, oy + 25), '1987', font(30), (255, 255, 255), 'mm')
            panel(lay, (pb[0] - 75, pb[1] - 215, pb[0] + 75, pb[1] - 165), y2, ap)
    elif ty == 'origins':
        for j, (key, nm, what, w) in enumerate(ORIG):
            tt = wt(ids[1], w)
            if t < tt - 0.2: continue
            ap = back((t - tt + 0.2) / 0.4)
            def oc(l, ox, oy, key=key, nm=nm, what=what):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 400, 210)
                im = logo_card(key, 80, nm); l.alpha_composite(im, (ox + 200 - im.width // 2, oy + 18))
                txt(dd, (ox + 200, oy + 128), 'ANTES HACÍA…', font(22, 'SemiBold'), (120, 120, 130), 'mm')
                fs = 34
                while font(fs).getlength(what) > 370: fs -= 1
                txt(dd, (ox + 200, oy + 170), what, font(fs), (200, 60, 40), 'mm')
            panel(lay, (130 + j * 425, 740, 530 + j * 425, 950), oc, ap)
    elif ty == 'rank':
        t_a = L[ids[1]]['t0']
        def pn(l, ox, oy):
            dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 1240, 560, CREAM, YEL, 6, 28)
            txt(dd, (ox + 620, oy + 44), 'INTERBRAND 2026 · VALOR DE MARCA (MILES DE MILLONES DE $)', font(26), (95, 98, 110), 'mm')
            names = ['apple', 'micro', 'google', 'amazon', 'samsung', 'nvidia', 'instagram', 'coca', 'toyota', 'youtube']
            for j, (key, nm, f2, val) in enumerate(RANK):
                tt = wt(ids[1], names[j]) if j else t_a
                ap = back((t - tt + 0.1) / 0.35)
                col = j // 5; row = j % 5
                x = ox + 30 + col * 600; y = oy + 84 + row * 92
                if ap <= 0:
                    a0 = min(1, max(0, (t - L[ids[0]]['t0'] - 0.5 - 0.12 * j) / 0.3))
                    if a0 > 0:
                        dd.rounded_rectangle((x, y, x + 580, y + 80), 16, fill=(238, 232, 215, int(255 * a0)), outline=(225, 218, 200, 255), width=2)
                        txt(dd, (x + 36, y + 40), str(j + 1), font(36), (200, 140, 20, int(255 * a0)), 'mm')
                        txt(dd, (x + 290, y + 40), '?', font(44), (175, 168, 150, int(255 * a0)), 'mm')
                    continue
                dd.rounded_rectangle((x, y, x + 580, y + 80), 16, fill=(255, 255, 255, int(255 * min(1, ap))), outline=(225, 218, 200, 255), width=2)
                txt(dd, (x + 36, y + 40), str(j + 1), font(36), (200, 140, 20), 'mm')
                im = logo_card(key, 60, nm)
                if im.width > 220: im = logo_card(key, int(60 * 220 / im.width), nm)
                l.alpha_composite(im, (int(x + 70), int(y + 40 - im.height / 2)))
                l.alpha_composite(flag_small(f2, 48, 36, 4), (x + 330, y + 22))
                txt(dd, (x + 560, y + 40), val, font(34), INK, 'rm')
        panel(lay, (340, 220, 1580, 780), pn, ease((t - L[ids[0]]['t0'] + 0.2) / 0.4))
        tc = L[ids[2]]['t0']
        if t >= tc - 0.1:
            def chip(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 720, 100, DARK, YEL, 5)
                l.alpha_composite(flag_small('us', 84, 63, 6), (ox + 22, oy + 18))
                txt(dd, (ox + 130, oy + 50), '8 DE LAS 10 SON DE EE. UU.', font(42), (255, 255, 255), 'lm')
            panel(lay, (600, 820, 1320, 920), chip, back((t - tc) / 0.4))
    if fade < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * fade)))
    base.alpha_composite(lay)

def group_hud(t, base):
    g = gr_at(t)
    if not g: return
    fade = ease((t - g['t0'] + 0.3) / 0.4) * (1 - ease((t - g['t1']) / 0.4))
    if fade <= 0.01: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    badge(lay, t, g['t0'], 'SIN MARCA FAMOSA FUERA DE CASA')
    isos = g['isos']; n = len(isos)
    per = min(n, 13); rows = (n + per - 1) // per
    def pn(l, ox, oy):
        dd = ImageDraw.Draw(l); hh = 70 + rows * 50
        card_bg(dd, ox, oy, 1000, hh)
        txt(dd, (ox + 30, oy + 36), f'{n} PAÍSES', font(34), INK, 'lm')
        txt(dd, (ox + 970, oy + 36), g['region'], font(26), (120, 120, 130), 'rm')
        for j, iso in enumerate(isos):
            ap = min(1, max(0, (t - g['t0'] - 0.03 * j) / 0.25))
            if ap <= 0: continue
            r_, c_ = divmod(j, per)
            fl = flag_small(G[iso]['iso2'], 56, 42, 5)
            if ap < 1: fl = fl.copy(); fl.putalpha(fl.getchannel('A').point(lambda v: int(v * ap)))
            l.alpha_composite(fl, (ox + 30 + c_ * 72, oy + 64 + r_ * 50))
    hh = 70 + rows * 50
    panel(lay, (460, 1040 - hh, 1460, 1040), pn, ease((t - g['t0'] + 0.2) / 0.35))
    if g['id'] == 'g_OCE':
        tp = wt('g_OCE', 'punto')
        if t >= tp - 0.1:
            def tv(l, ox, oy):
                dd = ImageDraw.Draw(l); card_bg(dd, ox, oy, 420, 120, DARK, YEL, 5)
                l.alpha_composite(flag_small('tv', 84, 63, 6), (ox + 22, oy + 28))
                txt(dd, (ox + 130, oy + 60), '.tv', font(72), YEL, 'lm')
                txt(dd, (ox + 260, oy + 60), 'TUVALU', font(30), (255, 255, 255), 'lm')
            panel(lay, (750, 560, 1170, 680), tv, back((t - tp) / 0.4))
    if fade < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * fade)))
    base.alpha_composite(lay)

def ending(t, base):
    if t < T_E1 - 0.3: return
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    a = ease((t - T_E1 + 0.3) / 0.5)
    txt(d, (960, 200), 'RESULTADO FINAL', font(92), YEL, 'mm', 8, (14, 18, 26))
    counts = S['sectors']
    keys = ['comida', 'tecnolog', 'motor', 'moda', 'bancos']
    for j, k in enumerate(SEC_ORDER):
        tt = wt('e2', keys[j]) - 0.05
        ap = back((t - tt) / 0.4)
        if ap <= 0: continue
        name, col = SEC[k]
        x = 960 + (j - 2) * 330
        def box(l, ox, oy, name=name, col=col, k=k):
            dd = ImageDraw.Draw(l)
            dd.rounded_rectangle((ox, oy + 8, ox + 300, oy + 268), 26, fill=(0, 0, 0, 90))
            dd.rounded_rectangle((ox, oy, ox + 300, oy + 260), 26, fill=CREAM + (255,), outline=col + (255,), width=8)
            txt(dd, (ox + 150, oy + 105), str(counts[k]), font(130), tuple(int(v * 0.85) for v in col), 'mm', 4, (40, 30, 20))
            txt(dd, (ox + 150, oy + 200), name, font(32), INK, 'mm')
            txt(dd, (ox + 150, oy + 236), SEC_EX[k], font(18, 'SemiBold'), (100, 100, 110), 'mm')
        scaled_layer(lay, box, (x - 150, 330, x + 150, 590), max(0.01, ap))
    ap = back((t - L['e3']['t0']) / 0.45)
    if ap > 0:
        def cta(l, ox, oy):
            dd = ImageDraw.Draw(l)
            dd.rounded_rectangle((ox, oy + 8, ox + 1000, oy + 138), 30, fill=(0, 0, 0, 90))
            dd.rounded_rectangle((ox, oy, ox + 1000, oy + 130), 30, fill=DARK + (240,), outline=(255, 255, 255, 120), width=3)
            txt(dd, (ox + 500, oy + 48), '¿CUÁL ES LA MARCA DE TU PAÍS?', font(50), (255, 255, 255), 'mm')
            txt(dd, (ox + 500, oy + 100), 'Te leo en los comentarios', font(30, 'SemiBold'), YEL, 'mm')
        scaled_layer(lay, cta, (460, 680, 1460, 810), max(0.01, ap))
    if a < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * a)))
    veil = Image.new('RGBA', (W, H), (8, 16, 24, int(95 * a)))
    base.alpha_composite(veil); base.alpha_composite(lay)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'still':
        ims = [frame(float(x)) for x in sys.argv[3:]]
        cols = 2 if len(ims) > 1 else 1; rows = (len(ims) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * 960, rows * 540))
        for i, im in enumerate(ims): sheet.paste(Image.fromarray(im).resize((960, 540), Image.LANCZOS), ((i % cols) * 960, (i // cols) * 540))
        sheet.save(sys.argv[2], quality=90)
        if len(ims) == 1: Image.fromarray(ims[0]).save(sys.argv[2].replace('.jpg', '_full.jpg'), quality=92)
    else:
        out, f0, f1 = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=subprocess.PIPE)
        import time; t0 = time.time()
        for fr in range(f0, f1):
            p.stdin.write(frame(fr / FPS).tobytes())
            if (fr - f0) % 300 == 0: print(fr, f'{(time.time() - t0) / max(1, fr - f0 + 1):.3f} s/f', flush=True)
        p.stdin.close(); p.wait()
