"""¿Qué exporta LATINOAMÉRICA al mundo? — test minute (16:9, 60 fps)"""
import math, json, os, glob, numpy as np, cv2
from engine import *
import character as chm

FPS = 60
STYLE = os.environ.get('LV_STYLE', 'openmoji')
HERE2 = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE2, 'out', 'timeline.json')))
END = TL['total'] + 0.4
CUE = {c['key']: c for c in TL['cues']}
w = None
S, IC, LG = {}, {}, {}
PR = None

LATAM = ['MEX', 'GTM', 'BLZ', 'HND', 'SLV', 'NIC', 'CRI', 'PAN', 'CUB', 'DOM', 'HTI', 'COL', 'VEN', 'GUY', 'SUR', 'ECU', 'PER',
         'BOL', 'BRA', 'PRY', 'URY', 'ARG', 'CHL']
PAL = [(110, 150, 232), (40, 210, 150), (35, 190, 215), (38, 40, 205), (90, 190, 60), (150, 70, 200), (230, 120, 40), (200, 70, 150),
       (60, 195, 150), (210, 60, 140), (40, 140, 240), (70, 170, 230)]  # BGR
COL = {'MEX': (60, 170, 70), 'GTM': (230, 150, 60), 'BLZ': (60, 60, 220), 'HND': (200, 70, 150), 'SLV': (40, 200, 250), 'NIC': (60, 60, 220),
       'CRI': (230, 150, 60), 'PAN': (150, 70, 200), 'CUB': (60, 60, 220), 'DOM': (230, 150, 60), 'HTI': (40, 200, 250), 'COL': (40, 200, 250),
       'VEN': (60, 60, 220), 'GUY': (150, 70, 200), 'SUR': (40, 140, 240), 'ECU': (200, 70, 150), 'PER': (60, 60, 220), 'BOL': (60, 200, 120),
       'BRA': (50, 190, 230), 'PRY': (200, 70, 150), 'URY': (230, 150, 60), 'ARG': (230, 180, 110), 'CHL': (40, 120, 240), 'USA': (210, 120, 50)}
WHITE = (255, 255, 255); GOLD = (60, 200, 255); DARK = (28, 24, 22)


def wt(key, word, k=0):
    """time of k-th word in cue containing `word` (prefix match, accents ignored loosely)"""
    c = CUE[key]; hits = [t for t, ww in c['words'] if ww.lower().strip('¿?¡!,.:').startswith(word.lower())]
    return hits[min(k, len(hits) - 1)] if hits else c['start']


def cs(key): return CUE[key]['start']


def ce(key): return CUE[key]['start'] + CUE[key]['dur']


def sticker(rgba, border=9, maxside=None):
    if maxside:
        f = maxside / max(rgba.shape[:2]); rgba = cv2.resize(rgba, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
    pad = border * 3
    a = np.pad(rgba, ((pad, pad), (pad, pad), (0, 0)))
    al = a[..., 3].astype(np.float32) / 255
    halo = cv2.dilate((al > 0.25).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * border + 1, 2 * border + 1))).astype(np.float32)
    halo = cv2.GaussianBlur(halo, (0, 0), 0.9)
    sh = cv2.GaussianBlur(np.pad(halo, ((7, 0), (4, 0)))[:halo.shape[0], :halo.shape[1]], (0, 0), 6) * 0.45
    out = np.zeros(a.shape[:2] + (4,), np.float32)
    rgb = a[..., 2::-1].astype(np.float32) if False else a[..., :3][..., ::-1].astype(np.float32)   # RGBA(PIL) -> BGR
    base_a = np.maximum(halo, al)
    col = np.full(a.shape[:2] + (3,), 255, np.float32)
    col = col * (1 - al[..., None]) + rgb * al[..., None]
    # composite over shadow
    A = base_a + sh * (1 - base_a)
    col = (col * base_a[..., None]) / np.maximum(A, 1e-4)[..., None]
    out[..., :3] = col; out[..., 3] = A
    return out


def load_rgba(p):
    from PIL import Image
    return np.asarray(Image.open(p).convert('RGBA'))


def init(D):
    global w, PR
    w = World(D)
    for iso in LATAM + ['USA', 'CAN', 'CHN']:
        S[iso] = w.shape(iso, frac=0.01)
    def norm(st): return cv2.resize(st, None, fx=256 / max(st.shape[:2]), fy=256 / max(st.shape[:2]), interpolation=cv2.INTER_AREA)
    for f in glob.glob(os.path.join(HERE2, 'ic', STYLE, '*.png')):
        k = os.path.basename(f)[:-4]
        a = load_rgba(f); ys, xs = np.nonzero(a[..., 3] > 10); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        IC[k] = norm(sticker(a, 7, maxside=300))
    rock = load_rgba(os.path.join(HERE2, 'ic', STYLE, 'rock.png')).astype(np.float32)
    ys, xs = np.nonzero(rock[..., 3] > 10); rock = rock[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    g = rock[..., :3].mean(-1, keepdims=True) / 255
    cu = np.where(g < 0.25, rock[..., :3], np.clip(g * np.array([235, 130, 70]) * 1.25, 0, 255))
    IC['copper'] = norm(sticker(np.concatenate([cu, rock[..., 3:]], -1).astype(np.uint8), 7, maxside=300))
    IC['avocado_half'] = IC['avocado']
    for k in ('corona', 'modelo', 'flag_mx', 'flag_us', 'flag_cn', 'flag_ca', 'flag_br'):
        LG[k] = sticker(load_rgba(os.path.join(HERE2, 'assets', k + '.png')), 9, maxside=300)
    ep = os.path.join(HERE2, 'out', 'env.npy')
    env = np.load(ep) if os.path.exists(ep) else chm.features(os.path.join(HERE2, 'out', 'voice48.wav'))
    PR = chm.Presenter(env, x=255, y=1052, scale=0.92)
    PR.vis = [(0.0, cs('tres') - 0.3), (cs('recorrer') + 0.1, cs('aguacate') - 0.1),
              (cs('fabricas') - 0.1, cs('productos') - 0.2), (cs('proveedor') - 0.1, END + 5)]
    PR.poses = [(0, 'wave'), (cs('spoiler') - 0.1, 'auto'), (cs('cerca'), 'open'), (cs('cerca') + 1.0, 'auto'), (cs('recorrer') + 0.2, 'point'),
                (cs('mexico') + 0.1, 'point'), (cs('fabricas'), 'shrug'), (wt('fabricas', 'fábricas') - 0.1, 'point'),
                (cs('proveedor'), 'count'), (cs('proveedor') + 1.2, 'auto'), (cs('brasil') + 0.3, 'point')]
    PR.moods = [(0, 'happy'), (cs('spoiler'), 'curious'), (cs('cerca'), 'happy'), (cs('fabricas'), 'serious'),
                (wt('fabricas', 'fábricas'), 'happy'), (cs('proveedor'), 'surprised'), (cs('proveedor') + 2.0, 'happy')]


def P(t, a, b): return min(max((t - a) / (b - a), 0.0), 1.0)


def win(t, a, b, fi=0.3, fo=0.3): return min(P(t, a, a + fi), 1 - P(t, b - fo, b))


def lerp(a, b, s): return a + (b - a) * s


# ---------- camera: keys are (t0, t1, (lon, lat, span, fx))
def cam_from(lon, lat, span, fx):
    c = Cam('merc', lon, lat, span=span).setup()
    c.lon = lon - (fx - W / 2) / c.sx / D2R
    return c.setup()


def cam_track(t, keys):
    cur = keys[0][2]
    for (t0, t1, k) in keys[1:]:
        if t <= t0: break
        if t < t1:
            s = ease5(P(t, t0, t1)); a, b = cur, k
            sp = math.exp(lerp(math.log(a[2]), math.log(b[2]), s))
            zoomout = 1 + 0.35 * math.sin(math.pi * s) * min(1, abs(a[0] - b[0]) / 30 + abs(a[1] - b[1]) / 30)
            return cam_from(lerp(a[0], b[0], s), lerp(a[1], b[1], s), sp * zoomout, lerp(a[3], b[3], s))
        cur = k
    return cam_from(*cur)


def place(img, rgba, x, y, scale=1.0, alpha=1.0, rot=0.0):
    if alpha <= 0.01 or scale <= 0.02: return
    r = rgba
    if scale != 1.0: r = cv2.resize(r, None, fx=scale, fy=scale, interpolation=cv2.INTER_LINEAR if scale > 1 else cv2.INTER_AREA)
    if rot:
        h, w_ = r.shape[:2]; M = cv2.getRotationMatrix2D((w_ / 2, h / 2), rot, 1.0)
        r = cv2.warpAffine(r, M, (w_, h), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    h, w_ = r.shape[:2]
    blend(img, r, int(x - w_ / 2), int(y - h / 2), alpha)


def pop(t, t0, dur=0.35):
    s = P(t, t0, t0 + dur)
    return back(s) if s < 1 else 1.0


def icon_at(img, cam, key, ll, t, t0, t1=1e9, size=150, label=None, lab_col=WHITE, dy=0, src=None):
    if t < t0 or t > t1 + 0.35: return
    a = 1 - P(t, t1, t1 + 0.35)
    xy, _ = cam.project(np.array(ll, float))
    sc = pop(t, t0) * size / 256
    bob = 6 * math.sin((t - t0) * 2.4 + ll[0])
    place(img, (src or IC)[key], xy[0], xy[1] + dy + bob, sc, a)
    if label and t > t0 + 0.12:
        pill(img, label, xy[0], xy[1] + dy + size * 0.62 + 18, a * min(1, (t - t0 - 0.12) / 0.25), 30)


def pill(img, txt, x, y, a, size=34, col=WHITE, bg=(30, 26, 22), accent=None):
    if a <= 0: return
    sc = back(min(1, a))
    t_ = text_img(txt, size, 700, col, shadow=False)
    tw = t_.shape[1] - 2 * int(size * 0.6)
    bw, bh = int((tw + size * 1.2) * sc), int(size * 1.75 * sc)
    if bw < 8 or bh < 8: return
    glass(img, x - bw / 2, y - bh / 2, bw, bh, r=bh // 2, alpha=min(1, a * 1.5), tint=bg, op=0.78)
    put_text(img, txt, x, y, size, 700, col, alpha=min(1, a * 1.5), scale=sc, shadow=False)


def big(img, txt, x, y, a, size=96, col=WHITE, anchor='c'):
    if a <= 0: return
    put_text(img, txt, x, y, size, 700, col, anchor=anchor, alpha=min(1, a * 2), scale=back(min(1, a * 1.3)), stroke=max(3, size // 14), scol=DARK)


def fills(img, cam, t, isos, t0, stagger=0.0, alpha=0.5, line=1.0, fade=None, cols=None):
    for i, iso in enumerate(isos):
        a = P(t, t0 + i * stagger, t0 + i * stagger + 0.35)
        if fade: a *= 1 - P(t, fade[0], fade[1])
        if a <= 0: continue
        col = (cols or COL).get(iso, (200, 200, 200))
        draw_shape(w, img, cam, S[iso], fill=col, falpha=alpha * a, line=WHITE, lalpha=line * a, th=1.6, glow=0.55)


def dashed(img, pts, col, th=3, dash=18, gap=12, prog=1.0, phase=0.0, alpha=1.0):
    if len(pts) < 2 or alpha <= 0: return
    seg = np.diff(pts, axis=0); L = np.sqrt((seg ** 2).sum(1)); cum = np.concatenate([[0], np.cumsum(L)])
    tot = cum[-1] * prog; out = []; s = (-phase % (dash + gap)) - (dash + gap)
    while s < tot:
        a, b = max(s, 0), min(s + dash, tot)
        if b > a:
            ts = np.linspace(a, b, 6)
            out.append(np.stack([np.interp(ts, cum, pts[:, 0]), np.interp(ts, cum, pts[:, 1])], -1).astype(np.float32))
        s += dash + gap
    glow_lines(img, out, col, th, 1.0, False, alpha, sig=5)


def arc(p0, p1, h=0.25, n=80):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    s = np.linspace(0, 1, n)[:, None]
    mid = (p0 + p1) / 2; d = p1 - p0; nrm = np.array([d[1], -d[0]])
    if nrm[1] > 0: nrm = -nrm
    return (1 - s) ** 2 * p0 + 2 * (1 - s) * s * (mid + nrm * h) + s ** 2 * p1



def arrow_head(img, tip, prev, col, size=26, alpha=1.0):
    d = np.array(tip, float) - np.array(prev, float); n = np.linalg.norm(d)
    if n < 1e-3: return
    d /= n; nrm = np.array([-d[1], d[0]])
    tri = np.array([tip + d * size * 0.4, tip - d * size + nrm * size * 0.62, tip - d * size - nrm * size * 0.62], np.float32)
    fill_polys(img, [tri + [3, 4]], (0, 0, 0), 0.3 * alpha)
    fill_polys(img, [tri], (255, 255, 255), alpha)
    inner = tri.mean(0) + (tri - tri.mean(0)) * 0.62
    fill_polys(img, [inner.astype(np.float32)], col, alpha)


def flow(img, cam, a_ll, b_ll, t, t0, t1=1e9, col=GOLD, label=None, icon=None, bend=0.28, width=7, dur=0.9, lab_side=-1):
    """animated export arrow: grows from a to b, arrowhead, travelling dashes + icon, label at b"""
    if t < t0 or t > t1 + 0.4: return
    al = 1 - P(t, t1, t1 + 0.4)
    p0 = cam.project(np.array(a_ll, float))[0]; p1 = cam.project(np.array(b_ll, float))[0]
    pts = arc(p0, p1, bend, 90)
    g = eout(P(t, t0, t0 + dur)); k = max(2, int(g * (len(pts) - 1)) + 1)
    part = pts[:k].astype(np.float32)
    glow_lines(img, [part + [2, 3]], (0, 0, 0), width + 4, 0.0, False, 0.25 * al, sig=4)
    glow_lines(img, [part], (255, 255, 255), width + 5, 0.4, False, al, sig=6)
    glow_lines(img, [part], col, width, 0.6, False, al, gcol=col, sig=6)
    if g >= 1:
        dashed(img, pts, (255, 255, 255), 3, 14, 26, 1.0, (t - t0) * 160, 0.8 * al)
    arrow_head(img, part[-1], part[max(0, k - 6)], col, 30, al)
    if icon is not None and g >= 1:
        ph = ((t - t0 - dur) * 0.45) % 1.0
        q = pts[int(ph * (len(pts) - 1))]
        place(img, IC[icon], q[0], q[1], 92 / 256, al * min(1, ph * 6, (1 - ph) * 6))
    if label and g > 0.6:
        lx = min(max(p1[0], 130), W - 130); ly = min(max(p1[1] + lab_side * 42, 48), H - 48)
        pill(img, label, lx, ly, al * P(t, t0 + dur * 0.6, t0 + dur * 0.6 + 0.3), 30, col)


def ripple(img, cam, ll, t, t0, col=(255, 255, 255), n=3, rmax=160):
    if t < t0 or t > t0 + 2.2: return
    c = cam.project(np.array(ll, float))[0]
    for i in range(n):
        s = (t - t0 - i * 0.35) / 1.3
        if 0 < s < 1:
            r = rmax * eout(s); a = (1 - s) * 0.9
            circ = np.stack([c[0] + r * np.cos(np.linspace(0, 6.3, 80)), c[1] + r * np.sin(np.linspace(0, 6.3, 80))], -1).astype(np.float32)
            glow_lines(img, [circ], col, 4, 0.6, True, a, sig=6)


def burst(img, x, y, t, t0, col=GOLD, n=12, r0=70, r1=170):
    s = P(t, t0, t0 + 0.5)
    if s <= 0 or s >= 1: return
    segs = []
    for i in range(n):
        a = i / n * 2 * np.pi + 0.2
        ra, rb = r0 + (r1 - r0) * eout(s) * 0.55, r0 + (r1 - r0) * eout(s)
        segs.append(np.array([[x + ra * np.cos(a), y + ra * np.sin(a)], [x + rb * np.cos(a), y + rb * np.sin(a)]], np.float32))
    glow_lines(img, segs, col, 6, 0.8, False, 1 - s, gcol=col, sig=5)

# ---------------------------------------------------------------------------
LL = dict(MEX=(-102.5, 23.5), MICH=(-101.9, 19.3), BRA=(-50, -11), CHL=(-70.5, -27), COL=(-73.5, 4.5), ECU=(-78.5, -1.5),
          PER=(-75.2, -10), BOL=(-64.8, -16.5), ARG=(-64.5, -34.5), URY=(-56.0, -32.8), PRY=(-58.3, -23.5), USA=(-98, 39.5),
          VEN=(-66.5, 7.5), GTM=(-90.3, 15.5))
CAMS = None


def cams():
    T = cs
    return [(0, 0, (-68, -14, 168, 880)),
            (T('spoiler'), T('spoiler') + 4, (-68, -14, 158, 980)),
            (wt('tres', 'café') - 0.55, wt('tres', 'café') + 0.05, (-50, -11, 62, 960)),
            (wt('tres', 'café') + 0.45, wt('tres', 'café') + 1.05, (-76, 12, 128, 960)),
            (wt('tres', 'aguacate') - 0.45, wt('tres', 'aguacate') + 0.05, (-102, 22.5, 40, 960)),
            (wt('tres', 'aguacate') + 0.45, wt('tres', 'aguacate') + 1.0, (-99, 30, 58, 960)),
            (wt('tres', 'cobre') - 0.45, wt('tres', 'cobre') + 0.05, (-71, -29, 48, 960)),
            (wt('tres', 'cobre') + 0.45, wt('tres', 'cobre') + 1.4, (-162, 0, 225, 960)),
            (T('despensa'), T('despensa') + 3.5, (-70, -15, 142, 960)),
            (T('recorrer') - 0.4, T('recorrer') + 0.6, (-70, -12, 158, 1150)),
            (T('mexico') - 0.5, T('mexico') + 0.6, (-101, 23, 40, 1190)),
            (T('aguacate') - 0.2, T('aguacate') + 0.6, (-101.5, 22.5, 36, 960)),
            (T('cerveza') - 0.2, T('cerveza') + 3, (-101.5, 23, 38, 960)),
            (T('fabricas') - 0.3, T('fabricas') + 0.5, (-101, 23, 42, 1190)),
            (T('productos') - 0.3, T('productos') + 0.5, (-102, 23.5, 38, 960)),
            (T('cliente') - 0.2, T('cliente') + 0.9, (-99, 31, 72, 960)),
            (T('ocho') - 0.2, T('ocho') + 0.6, (-104, 31, 70, 760)),
            (T('proveedor') - 0.3, T('proveedor') + 0.6, (-99, 32, 76, 1230)),
            (T('brasil') - 0.2, T('brasil') + 1.0, (-53, -13, 62, 1230))]


def frame1(t):
    global CAMS
    if CAMS is None: CAMS = cams()
    cam = cam_track(t, CAMS)
    img = w.base(cam)
    T = cs
    # ---------- country fills
    fills(img, cam, t, LATAM, 0.05, 0.05, 0.5, 1.0, fade=(T('mexico') - 0.4, T('mexico') + 0.4))
    fills(img, cam, t, ['MEX'], T('mexico') - 0.2, 0, 0.55, 1.0, fade=(T('cliente') + 30, T('cliente') + 31))
    fills(img, cam, t, ['USA'], wt('cliente', 'estados'), 0, 0.32, 1.0)
    fills(img, cam, t, ['CHN'] if False else [], 0)
    fills(img, cam, t, ['BRA'], T('brasil') + 0.4, 0, 0.55, 1.0)
    vignette(img, 0.25)
    # ---------- title
    a = win(t, 0.15, T('spoiler') + 1.0, 0.25, 0.45)
    if a > 0:
        big(img, '¿QUÉ EXPORTA', 1480, 330, P(t, 0.15, 0.55) * a, 92)
        big(img, 'LATINOAMÉRICA', 1480, 445, P(t, 0.45, 0.85) * a, 108, GOLD)
        big(img, 'AL MUNDO?', 1480, 560, P(t, 0.75, 1.15) * a, 92)
    a = win(t, wt('spoiler', 'sorprender'), T('cerca') + 0.1, 0.3, 0.3)
    if a > 0: pill(img, '¿LO ESTÁS USANDO AHORA MISMO?', 1300, 960, a, 40, GOLD)
    a = win(t, T('cerca'), T('tres') - 0.2, 0.25, 0.3)
    if a > 0: pill(img, 'MIRA A TU ALREDEDOR', 1300, 960, a, 40)
    # ---------- three everyday things
    end3 = T('despensa') - 0.2
    prods = [('coffee', 'café', LL['BRA'], 'CAFÉ DE BRASIL', 'USA', (-98, 39), 'EE. UU.', (60, 200, 255)),
             ('avocado', 'aguacate', LL['MEX'], 'AGUACATE DE MÉXICO', 'USA', (-98, 38), 'EE. UU.', (90, 220, 120)),
             ('copper', 'cobre', LL['CHL'], 'COBRE DE CHILE', 'CHN', (103, 34), 'CHINA', (70, 150, 240))]
    for i, (key, word, ll, lab, diso, dll, dlab, col) in enumerate(prods):
        t0 = wt('tres', word) - 0.05
        t1 = (wt('tres', prods[i + 1][1]) - 0.45) if i < 2 else end3
        if t < t0 - 0.1 or t > t1 + 0.45: continue
        fa = P(t, t0 + 0.5, t0 + 0.9) * (1 - P(t, t1, t1 + 0.4))
        if fa > 0: draw_shape(w, img, cam, S[diso], fill=col, falpha=0.45 * fa, line=WHITE, lalpha=fa, th=2, glow=0.8, gcol=col)
        flow(img, cam, ll, dll, t, t0 + 0.55, t1, col, dlab, key, 0.25 if diso == 'USA' else -0.18, width=8, dur=0.8)
        icon_at(img, cam, key, ll, t, t0, t1, 210, lab)
    # ---------- pantry and mines
    t_d, t_m = wt('despensa', 'despensas'), wt('despensa', 'minas')
    endd = T('recorrer') + 0.2
    for i, (k, ll) in enumerate([('banana', LL['ECU']), ('corn', LL['ARG']), ('cow', LL['URY']), ('coffee', LL['COL']), ('banana', LL['GTM'])]):
        icon_at(img, cam, k, ll, t, t_d - 0.3 + i * 0.12, endd, 205)
    for i, (k, ll) in enumerate([('gold', LL['PER']), ('pickaxe', LL['BOL']), ('copper', (-69.5, -23))]):
        icon_at(img, cam, k, ll, t, t_m - 0.1 + i * 0.12, endd, 205)
    a = win(t, t_d, endd, 0.25, 0.3)
    if a > 0: pill(img, 'DESPENSA DEL MUNDO', 720, 1000, a, 38, (120, 230, 140))
    a = win(t, t_m, endd, 0.25, 0.3)
    if a > 0: pill(img, 'Y SU GRAN MINA', 1220, 1000, a, 38, GOLD)
    # route
    t_r = wt('recorrer', 'país')
    a = win(t, T('recorrer') + 0.3, T('mexico') + 0.3, 0.3, 0.4)
    if a > 0:
        route = [LL['MEX'], LL['GTM'], LL['COL'], LL['PER'], (-69, -22), LL['ARG']]
        pts = np.concatenate([arc(cam.project(np.array(route[i], float))[0], cam.project(np.array(route[i + 1], float))[0], 0.15, 30) for i in range(len(route) - 1)])
        prog = P(t, T('recorrer') + 0.3, T('recorrer') + 2.4)
        dashed(img, pts, GOLD, 4, 20, 12, prog, t * 60, a)
        k = int(prog * (len(pts) - 1))
        cv2.circle(img, (int(pts[k][0]), int(pts[k][1])), 13, (255, 255, 255), -1, cv2.LINE_AA); cv2.circle(img, (int(pts[k][0]), int(pts[k][1])), 8, GOLD, -1, cv2.LINE_AA)
    # ---------- Mexico
    t_mx = T('mexico')
    a = win(t, t_mx + 0.25, T('aguacate') + 0.6, 0.3, 0.3)
    if a > 0:
        place(img, LG['flag_mx'], 1190, 115, back(P(t, t_mx + 0.25, t_mx + 0.6)) * 0.55, a)
        big(img, 'MÉXICO', 1190, 215, a, 92)
    t_ag = wt('aguacate', 'aguacate')
    end_ag = T('cerveza') - 0.1
    icon_at(img, cam, 'avocado', LL['MICH'], t, t_ag - 0.1, end_ag, 330)
    if t > wt('aguacate', 'mayor') and t < end_ag + 0.4:
        a = 1 - P(t, end_ag, end_ag + 0.35)
        xy, _ = cam.project(np.array(LL['MICH'], float))
        place(img, IC['medal'], xy[0] + 185, xy[1] - 110, pop(t, wt('aguacate', 'mayor')) * 130 / 256, a, rot=8)
        pill(img, 'N.º 1 DEL MUNDO EN AGUACATE', 1420, 110, a * P(t, wt('aguacate', 'mayor'), wt('aguacate', 'mayor') + 0.3), 40, GOLD)
    # 4 of 10 card
    t4 = wt('diez', 'cuatro')
    a = win(t, t4 - 0.1, end_ag, 0.3, 0.3)
    if a > 0:
        cw, ch = 1180, 240; x0, y0 = 960 - cw / 2, 815 + (1 - eout(P(t, t4 - 0.1, t4 + 0.3))) * 60
        glass(img, x0, y0, cw, ch, 30, a)
        for i in range(10):
            ti = t4 + 0.1 + i * 0.09
            sc = pop(t, ti) * 92 / 256
            ic = IC['avocado_half'] if i < 4 else (IC['avocado_half'] * np.array([0.35, 0.35, 0.35, 1], np.float32))
            place(img, ic, x0 + 90 + i * 111, y0 + 92, sc * 1.25, a)
        put_text(img, '4 DE CADA 10 AGUACATES EXPORTADOS SON MEXICANOS', 960, y0 + 196, 34, 700, WHITE, alpha=a * P(t, wt('diez', 'exportan'), wt('diez', 'exportan') + 0.3), shadow=False)
        big(img, '40 %', 1350, 330, a * P(t, wt('diez', 'salen') - 0.3, wt('diez', 'salen')), 130, GOLD)
    # beer
    t_b = wt('cerveza', 'cerveza'); end_b = T('fabricas') + 0.2
    icon_at(img, cam, 'beer', (-101, 24.5), t, t_b - 0.15, end_b, 330)
    a = win(t, t_b, end_b, 0.3, 0.3)
    if a > 0: pill(img, 'N.º 1 DEL MUNDO EN CERVEZA', 960, 1000, a, 40, GOLD)
    icon_at(img, cam, 'corona', (-108.5, 29.5), t, wt('cerveza', 'corona') - 0.05, end_b, 260, src=LG)
    icon_at(img, cam, 'modelo', (-94.5, 19.5), t, wt('cerveza', 'modelo') - 0.05, end_b, 210, src=LG)
    # field vs factory
    t_c, t_f = wt('fabricas', 'campo'), wt('fabricas', 'fábricas'); end_f = T('productos') + 0.1
    if t > t_c - 0.1 and t < end_f + 0.4:
        a = 1 - P(t, end_f, end_f + 0.35)
        xy, _ = cam.project(np.array((-106, 25.5), float))
        g = 1 - 0.6 * P(t, t_f, t_f + 0.3)
        ic = IC['corn'] * np.array([g, g, g, 1], np.float32)
        place(img, ic, xy[0], xy[1], pop(t, t_c - 0.1) * 240 / 256, a)
        if t > t_f:
            s = P(t, t_f, t_f + 0.25)
            glow_lines(img, [np.array([[xy[0] - 70, xy[1] - 70], [xy[0] - 70 + 140 * s, xy[1] - 70 + 140 * s]], np.float32)], (60, 60, 240), 12, 0.6, False, a)
    icon_at(img, cam, 'factory', (-99, 21.8), t, t_f - 0.1, end_f, 360)
    # products
    t_p = T('productos'); end_p = T('ocho') + 1.2
    prods = [('car', 'coches', (-106.5, 28.5), 'COCHES'), ('truck', 'camiones', (-98.5, 27.5), 'CAMIONES'),
             ('laptop', 'ordenadores', (-104, 21.0), 'ORDENADORES'), ('tv', 'televisores', (-96.5, 19.0), 'TELEVISORES')]
    t_cl = wt('cliente', 'estados')
    for k, word, ll, lab in prods:
        t0 = wt('productos', word) - 0.05
        if t < t_cl: icon_at(img, cam, k, ll, t, t0, end_p, 230, lab)
    # flow to USA
    if t >= t_cl:
        a = 1 - P(t, end_p, end_p + 0.4)
        p0 = cam.project(np.array((-102, 23), float))[0]; p1 = cam.project(np.array(LL['USA'], float))[0]
        pts = arc(p0, p1, 0.18, 90)
        dashed(img, pts, GOLD, 5, 22, 14, P(t, t_cl, t_cl + 0.6), t * 80, a)
        keys = ['car', 'truck', 'laptop', 'tv', 'avocado', 'beer']
        for i in range(10):
            ph = ((t - t_cl) * 0.55 + i / 10) % 1.0
            if t - t_cl < i * 0.18: continue
            k = int(ph * (len(pts) - 1))
            fa = a * min(1, ph * 6, (1 - ph) * 6)
            place(img, IC[keys[i % len(keys)]], pts[k][0], pts[k][1], 140 / 256, fa)
        pill(img, 'CLIENTE N.º 1: ESTADOS UNIDOS', 960, 110, a * P(t, t_cl, t_cl + 0.3), 40, GOLD)
    # 83 %
    t_8 = T('ocho'); end_8 = T('proveedor') + 0.3
    a = win(t, t_8 - 0.1, end_8, 0.35, 0.35)
    if a > 0:
        x0, y0, cw, ch = 1150, 300 + (1 - eout(P(t, t_8 - 0.1, t_8 + 0.3))) * 50, 680, 520
        glass(img, x0, y0, cw, ch, 30, a)
        v = 83 * eout(P(t, t_8 + 0.2, t_8 + 2.2))
        big(img, f'{int(round(v))} %', x0 + cw / 2, y0 + 120, a, 150, GOLD)
        bx, by, bw = x0 + 60, y0 + 230, cw - 120
        fill_polys(img, [np.array([[bx, by], [bx + bw, by], [bx + bw, by + 34], [bx, by + 34]], np.float32)], (70, 60, 55), 0.9 * a)
        fill_polys(img, [np.array([[bx, by], [bx + bw * v / 100, by], [bx + bw * v / 100, by + 34], [bx, by + 34]], np.float32)], GOLD, a)
        put_text(img, 'de lo que exporta México', x0 + cw / 2, y0 + 310, 36, 600, WHITE, alpha=a, shadow=False)
        put_text(img, 'acaba en Estados Unidos (2024)', x0 + cw / 2, y0 + 360, 36, 600, WHITE, alpha=a, shadow=False)
        for i in range(10):
            ti = wt('ocho', 'ocho') + i * 0.06
            ic = IC['dollar'] if i < 8 else IC['dollar'] * np.array([0.35, 0.35, 0.35, 1], np.float32)
            place(img, ic, x0 + 75 + i * 59, y0 + 450, pop(t, ti) * 58 / 256, a)
    # supplier ranking
    t_pr = T('proveedor'); end_pr = T('brasil') + 0.3
    a = win(t, t_pr + 0.2, end_pr, 0.35, 0.35)
    if a > 0:
        x0, y0, cw, ch = 1010, 250 + (1 - eout(P(t, t_pr + 0.2, t_pr + 0.6))) * 50, 760, 560
        glass(img, x0, y0, cw, ch, 30, a)
        put_text(img, 'MAYORES PROVEEDORES', x0 + cw / 2, y0 + 62, 42, 700, GOLD, alpha=a, shadow=False)
        put_text(img, 'DE ESTADOS UNIDOS (2024)', x0 + cw / 2, y0 + 112, 34, 600, WHITE, alpha=a, shadow=False)
        rows = [('flag_mx', 'México', '505.000 M$', wt('proveedor', 'méxico')), ('flag_cn', 'China', '439.000 M$', wt('proveedor', 'china')),
                ('flag_ca', 'Canadá', '413.000 M$', wt('proveedor', 'canadá'))]
        for i, (fk, nm, val, ti) in enumerate(rows):
            ra = a * P(t, ti - 0.1, ti + 0.2)
            if ra <= 0: continue
            yy = y0 + 210 + i * 118
            col = GOLD if i == 0 else WHITE
            put_text(img, f'{i + 1}', x0 + 70, yy, 64, 700, col, alpha=ra)
            place(img, LG[fk], x0 + 190, yy, pop(t, ti - 0.1) * 0.36, ra)
            put_text(img, nm, x0 + 290, yy, 52, 700, col, anchor='l', alpha=ra)
            put_text(img, val, x0 + cw - 50, yy, 38, 600, (220, 220, 220), anchor='r', alpha=ra, shadow=False)
    # Brazil teaser
    t_br = wt('brasil', 'brasil')
    a = P(t, t_br - 0.2, t_br + 0.2)
    if a > 0:
        place(img, LG['flag_br'], 1240, 115, pop(t, t_br - 0.2) * 0.55, a)
        big(img, 'BRASIL', 1240, 215, a, 92, (90, 220, 120))
    # ---------- export arrows, ripples, bursts
    flow(img, cam, LL['MICH'], (-99, 31.5), t, wt('diez', 'salen') - 0.2, end_ag, (90, 220, 120), 'EE. UU.', 'avocado', 0.3, lab_side=1)
    flow(img, cam, (-101, 25.5), (-99, 32), t, wt('cerveza', 'mayor'), end_b, GOLD, 'EE. UU.', 'beer', -0.3, lab_side=1)
    flow(img, cam, (-99, 23), (-86, 27), t, wt('cerveza', 'mayor') + 0.3, end_b, GOLD, 'EUROPA', 'beer', -0.25, lab_side=1)
    ripple(img, cam, LL['MEX'], t, t_mx - 0.1, (120, 255, 150))
    ripple(img, cam, LL['USA'], t, t_cl, (255, 200, 120))
    ripple(img, cam, LL['BRA'], t, t_br - 0.2, (120, 230, 255))
    ripple(img, cam, LL['MICH'], t, t_ag - 0.1, (120, 255, 150), 2, 120)
    burst(img, 1350, 330, t, wt('diez', 'salen'))
    burst(img, 1150 + 340, 420, t, T('ocho') + 2.2)
    xy_m = cam.project(np.array(LL['MICH'], float))[0]
    burst(img, xy_m[0] + 185, xy_m[1] - 110, t, wt('aguacate', 'mayor'), GOLD, 10, 50, 120)
    # presenter
    PR.draw(img, t)
    # fade in/out
    fo = P(t, END - 0.5, END)
    if fo > 0: img *= 1 - fo
    return img


SFX = []
def sfx_events():
    T = cs; ev = [(0.15, 'pop'), (0.45, 'pop'), (0.75, 'pop')]
    ev += [(wt('spoiler', 'sorprender'), 'pop'), (T('cerca'), 'pop')]
    ev += [(wt('tres', x) - 0.55, 'whoosh') for x in ('café', 'aguacate', 'cobre')] + [(wt('tres', x) - 0.05, 'pop') for x in ('café', 'aguacate', 'cobre')] + [(wt('tres', x) + 0.55, 'swish') for x in ('café', 'aguacate', 'cobre')]
    ev += [(wt('despensa', 'despensas') - 0.3 + i * 0.12, 'tick') for i in range(6)] + [(wt('despensa', 'minas') - 0.1 + i * 0.12, 'tick') for i in range(4)]
    ev += [(T('recorrer') - 0.4, 'whoosh'), (T('mexico') - 0.5, 'whoosh'), (T('mexico') + 0.25, 'hit'), (wt('aguacate', 'aguacate') - 0.1, 'pop'),
           (wt('aguacate', 'mayor'), 'pop'), (wt('diez', 'cuatro') - 0.1, 'swish')] + [(wt('diez', 'cuatro') + 0.1 + i * 0.09, 'tick') for i in range(10)]
    ev += [(wt('diez', 'salen') - 0.3, 'hit'), (wt('cerveza', 'cerveza') - 0.15, 'pop'), (wt('cerveza', 'corona') - 0.05, 'click'),
           (wt('cerveza', 'modelo') - 0.05, 'click'), (wt('fabricas', 'campo') - 0.1, 'pop'), (wt('fabricas', 'fábricas') - 0.1, 'hit')]
    ev += [(wt('productos', x) - 0.05, 'pop') for x in ('coches', 'camiones', 'ordenadores', 'televisores')]
    ev += [(T('cliente') - 0.2, 'whoosh'), (wt('cliente', 'estados'), 'swish'), (T('ocho') - 0.1, 'pop'), (T('ocho') + 0.2, 'ticks:%.2f:%.2f' % (T('ocho') + 0.2, T('ocho') + 2.2))]
    ev += [(T('proveedor') + 0.2, 'swish')] + [(wt('proveedor', x) - 0.1, 'pop') for x in ('méxico', 'china', 'canadá')]
    ev += [(T('brasil') - 0.2, 'whoosh'), (wt('brasil', 'brasil') - 0.2, 'hit')]
    return ev


def cam_speed(t, h=1 / 120):
    a, b = cam_track(t - h, CAMS), cam_track(t + h, CAMS)
    dl = abs(a.lon - b.lon) * a.sx * D2R + abs(a.my - b.my) * a.sx
    return dl + abs(math.log(a.span / b.span)) * 900


def frame(t):
    global CAMS
    if CAMS is None: CAMS = cams()
    v = cam_speed(t)
    if v < 6: return frame1(t)
    n = 3 if v < 25 else 5
    acc = 0
    for k in range(n):
        acc = acc + frame1(t + (k - (n - 1) / 2) / (FPS * n) * 1.6)
    return acc / n
