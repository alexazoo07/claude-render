"""motor del video '¿cuantos paises caben dentro de españa?' (estilo hexagonos)
  python3 render_cabe.py still out/x.jpg T1 T2 ...
  python3 render_cabe.py video out/x.mp4 F0 F1      (fotogramas F0..F1-1)
todo sale de data/plan.json (tiempos) + data/geo_cabe.pkl"""
import sys, os, json, math, pickle, subprocess
import numpy as np, cv2
import fcntl
_lk = open('/tmp/cabe_setup.lock', 'w'); fcntl.flock(_lk, fcntl.LOCK_EX)   # 4 procesos a la vez en la nube
try:
    import cairocffi as cairo, shapely
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'cairocffi', 'shapely'], check=True)
    import cairocffi as cairo, shapely
def _fonts():
    if 'Lilita' not in subprocess.run(['fc-list'], capture_output=True, text=True).stdout:
        d = os.path.expanduser('~/.fonts'); os.makedirs(d, exist_ok=True)
        for f in os.listdir(os.environ.get('CABE', '/home/claude/peru') + '/fonts'):
            subprocess.run(['cp', os.environ.get('CABE', '/home/claude/peru') + '/fonts/' + f, d])
        subprocess.run(['fc-cache', '-f'])
_fonts()
fcntl.flock(_lk, fcntl.LOCK_UN)
W, H, FPS = 1920, 1080, 60
P = os.environ.get('CABE', '/home/claude/peru') + '/'
FLAGS = os.environ.get('FLAGS', '/home/claude/qt/data/flags') + '/'
G = pickle.load(open(P + 'data/geo_cabe.pkl', 'rb'))
GEO, EXTRA, HOST = G['geo'], G['extra'], G['host']
CO = {c['iso']: c for c in json.load(open(P + 'data/countries.json'))}
PL = json.load(open(P + 'data/plan.json'))
A_HOST = PL['host_area']; UNIT = PL['unit']
FONT = 'Lilita One'
# ---------------------------------------------------------------- colores (sacados de la referencia)
OC_T, OC_B = (93, 176, 230), (60, 144, 211)
LAND = (244 / 255, 234 / 255, 209 / 255); BORD = (0.72, 0.68, 0.60)
GR_F = (82 / 255, 192 / 255, 72 / 255); GR_L = (36 / 255, 132 / 255, 28 / 255); GR_O = (30 / 255, 110 / 255, 25 / 255)
BLUE = (0.16, 0.40, 0.85); RED = (0.89, 0.20, 0.22); GREEN = (0.22, 0.70, 0.25); ORANGE = (0.98, 0.62, 0.12); YEL = (1.0, 0.83, 0.25)
INK = (0.08, 0.08, 0.1)
# ---------------------------------------------------------------- utilidades
def _sc(cr, x, y):
    if abs(x) < 0.03: x = 0.03 if x >= 0 else -0.03
    if abs(y) < 0.03: y = 0.03 if y >= 0 else -0.03
    cr.scale(x, y)
    if abs(x) <= 0.03 or abs(y) <= 0.03: cr.rectangle(0, 0, 0, 0); cr.clip()   # escala ~0: no pintar nada hasta el restore
def _sck(cr, k):
    _sc(cr, k, k)
    if abs(k) < 0.12: cr.rectangle(0, 0, 0, 0); cr.clip()   # carteles que aun no han salido: nada de rectangulitos
def cl(x, a=0., b=1.): return a if x < a else b if x > b else x
def sm(x): x = cl(x); return x * x * (3 - 2 * x)
def smt(x): x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10)
def eob(x):  # ease out back
    x = cl(x); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def eoc(x): x = cl(x); return 1 - (1 - x) ** 3
def win(t, a, b, fi=0.25, fo=0.25):
    if t < a or t > b: return 0.
    return min(cl((t - a) / fi) if fi else 1, cl((b - t) / fo) if fo else 1)
def fmt(n, d=0):
    s = f'{n:,.{d}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
    return s
def km(n): return fmt(round(n)) + ' km²'
def pct(x): return fmt(x, 1) + ' %'
# ---------------------------------------------------------------- banderas
_fl = {}
def flag(iso2, kind='4x3'):
    k = (iso2, kind)
    if k not in _fl:
        p = FLAGS + f'{iso2}_{kind}.png'
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED) if os.path.exists(p) else np.full((90, 120, 3), 200, np.uint8)
        if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
        if max(im.shape[:2]) > 600:
            f = 600 / max(im.shape[:2]); im = cv2.resize(im, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
        im = np.ascontiguousarray(im)
        surf = cairo.ImageSurface.create_for_data(memoryview(im.reshape(-1)), cairo.FORMAT_ARGB32, im.shape[1], im.shape[0], im.strides[0])
        small = cv2.resize(im[:, :, :3], (24, 18), interpolation=cv2.INTER_AREA)[:, :, ::-1] / 255.
        _fl[k] = (surf, im, small)
    return _fl[k]
def iso2(a3): return CO[a3]['iso2']
def flag_color(a3, u, v):
    s = flag(iso2(a3))[2]; return tuple(s[int(cl(v, 0, .999) * 18), int(cl(u, 0, .999) * 24)])
def flag_pattern(a3, x0, y0, x1, y1):
    surf = flag(iso2(a3))[0]
    pat = cairo.SurfacePattern(surf); pat.set_filter(cairo.FILTER_GOOD)
    m = cairo.Matrix(); m.translate(x0, y0); m.scale((x1 - x0) / surf.get_width(), (y1 - y0) / surf.get_height()); m.invert()
    pat.set_matrix(m); return pat
_img = {}
def img(path):
    if path not in _img:
        im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
        a = im[:, :, 3:4].astype(np.float32) / 255; im[:, :, :3] = (im[:, :, :3] * a).astype(np.uint8)  # premult
        im = np.ascontiguousarray(im)
        _img[path] = cairo.ImageSurface.create_for_data(memoryview(im.reshape(-1)), cairo.FORMAT_ARGB32, im.shape[1], im.shape[0], im.strides[0]), im
    return _img[path][0]
def draw_img(cr, path, x, y, w, h=None, a=1.):
    s = img(path); h = h or w * s.get_height() / s.get_width()
    cr.save(); cr.translate(x, y); _sc(cr, w / s.get_width(), h / s.get_height()); cr.set_source_surface(s, 0, 0)
    cr.get_source().set_filter(cairo.FILTER_GOOD); cr.paint_with_alpha(a); cr.restore()
def emoji(cr, code, x, y, sz, a=1.): draw_img(cr, P + f'assets/e_{code}.png', x, y, sz, sz, a)
# ---------------------------------------------------------------- texto
def font(cr, sz): cr.select_font_face(FONT); cr.set_font_size(sz)
def tw(cr, s, sz): font(cr, sz); e = cr.text_extents(s); return e[4]
def text(cr, s, x, y, sz, col=INK, a=1., anchor='l', outline=0, ocol=INK, shadow=0):
    font(cr, sz); e = cr.text_extents(s); w = e[4]
    if anchor == 'c': x -= w / 2
    elif anchor == 'r': x -= w
    if shadow:
        cr.move_to(x + shadow * .35, y + shadow); cr.text_path(s)
        if outline: cr.set_line_width(outline * 2); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_source_rgba(0, 0, 0, .45 * a); cr.stroke_preserve()
        cr.set_source_rgba(0, 0, 0, .45 * a); cr.fill()
    cr.move_to(x, y); cr.text_path(s)
    if outline:
        cr.set_line_width(outline * 2); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_source_rgba(*ocol, a); cr.stroke_preserve()
    cr.set_source_rgba(*col, a); cr.fill()
    return w
def rrect(cr, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
def card(cr, x, y, w, h, a=1., fill=(1, 1, 1), r=14, bw=3.5, sh=7):
    rrect(cr, x, y + sh, w, h, r); cr.set_source_rgba(0.05, 0.05, 0.07, .85 * a); cr.fill()
    rrect(cr, x, y, w, h, r); cr.set_source_rgba(*fill, a); cr.fill_preserve()
    cr.set_source_rgba(*INK, a); cr.set_line_width(bw); cr.stroke()
def flagbox(cr, a3, x, y, w, h, a=1., r=5):
    cr.save(); rrect(cr, x, y, w, h, r); cr.clip(); cr.set_source(flag_pattern(a3, x, y, x + w, y + h)); cr.paint_with_alpha(a); cr.restore()
    rrect(cr, x, y, w, h, r); cr.set_source_rgba(*INK, .8 * a); cr.set_line_width(2); cr.stroke()
def pop(t, t0, d=0.35): return eob((t - t0) / d) if t >= t0 else 0.
# ---------------------------------------------------------------- mapa y camara
HB = HOST.bounds; HCX, HCY = (HB[0] + HB[2]) / 2, (HB[1] + HB[3]) / 2
PHI = math.radians(-9.28); KLOC = 1 / math.cos(PHI)   # local -> unidades mercator a la latitud de peru
class Cam:
    def __init__(s, cx, cy, sc): s.cx, s.cy, s.s = cx, cy, sc
    def p(s, x, y): return (x - s.cx) * s.s + W / 2, (s.cy - y) * s.s + H / 2
    def mat(s, cr): cr.translate(W / 2, H / 2); _sc(cr, s.s, -s.s); cr.translate(-s.cx, -s.cy)
def frame_box(x0, y0, x1, y1, ml=0.06, mr=0.06, mt=0.2, mb=0.12):
    """camara que encuadra la caja (mercator) dejando margenes en fraccion de pantalla"""
    aw, ah = W * (1 - ml - mr), H * (1 - mt - mb)
    sc = min(aw / (x1 - x0), ah / (y1 - y0))
    cx = (x0 + x1) / 2 - ((ml - mr) * W / 2) / sc
    cy = (y0 + y1) / 2 + ((mt - mb) * H / 2) / sc
    return (cx, cy, sc)
TOLS = sorted(next(iter(GEO.values()))['map'].keys())
def pick_tol(sc):
    best = TOLS[0]
    for t in TOLS:
        if t * sc <= 0.9: best = t
    return best
_ocean = None
def ocean():
    global _ocean
    if _ocean is None:
        g = np.linspace(0, 1, H)[:, None]
        col = np.array(OC_T)[None, :] * (1 - g) + np.array(OC_B)[None, :] * g
        im = np.zeros((H, W, 4), np.uint8); im[:, :, 0] = col[:, 2:3]; im[:, :, 1] = col[:, 1:2]; im[:, :, 2] = col[:, 0:1]; im[:, :, 3] = 255
        _ocean = im
    return _ocean
def path_rings(cr, rings):
    for poly in rings:
        for ring in poly:
            cr.move_to(float(ring[0, 0]), float(ring[0, 1]))
            for x, y in ring[1:]: cr.line_to(float(x), float(y))
            cr.close_path()
def draw_map(cr, cam):
    t = pick_tol(cam.s)
    x0, x1 = cam.cx - W / 2 / cam.s, cam.cx + W / 2 / cam.s; y0, y1 = cam.cy - H / 2 / cam.s, cam.cy + H / 2 / cam.s
    cr.save(); cam.mat(cr); cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    vis = []
    for d in list(GEO.values()) + list(EXTRA.values()):
        b = d['mbox']
        if b[2] < x0 or b[0] > x1 or b[3] < y0 or b[1] > y1: continue
        vis.append(d); path_rings(cr, d['map'][t])
    cr.set_source_rgb(*LAND); cr.fill()
    for d in vis: path_rings(cr, d['map'][t])
    cr.restore(); cr.set_source_rgb(*BORD); cr.set_line_width(1.1); cr.stroke()
# ---------------------------------------------------------------- rejilla de hexagonos
HX = PL['hex']; NH = len(HX['c']); HC = np.array(HX['c']); HR = HX['r']   # centros mercator, radio
ANG = [math.radians(30 + 60 * k) for k in range(6)]
HOFF = np.array([[math.cos(a), math.sin(a)] for a in ANG])
def hex_path(cr, x, y, r):
    cr.move_to(x + HOFF[0, 0] * r, y + HOFF[0, 1] * r)
    for k in range(1, 6): cr.line_to(x + HOFF[k, 0] * r, y + HOFF[k, 1] * r)
    cr.close_path()
HOSTR = None
def host_rings():
    global HOSTR
    if HOSTR is None:
        from shapely.geometry import Polygon
        ps = HOST.geoms if hasattr(HOST, 'geoms') else [HOST]
        HOSTR = [[np.asarray(p.exterior.coords, np.float32)] + [np.asarray(i.coords, np.float32) for i in p.interiors] for p in ps]
    return HOSTR
# ---------------------------------------------------------------- formas a escala real
def loc_rings(a3, sc):
    d = GEO[a3]; t = pick_tol(sc * KLOC)
    for tt in [t] + TOLS:
        if d['loc'][tt]: return d['loc'][tt]
    return []
def loc_box(a3):
    b = GEO[a3]['lbox']; return b * KLOC
# ---------------------------------------------------------------- estado a partir del plan
ROUNDS = PL['rounds']
ITEMS = [it for r in ROUNDS for it in r['items']]
def round_at(t):
    cur = None
    for r in ROUNDS:
        if t >= r['t0'] - 0.01: cur = r
    return cur
def cam_keys():
    """lista de (t, (cx,cy,s)) con la camara; entre keys se interpola suave"""
    return PL['_camkeys']
def build_cam():
    """camara: objetivo por tramos (encuadre de cada momento) suavizado con un filtro gaussiano
    -> nunca hay tirones: posicion, zoom y velocidad siempre continuos"""
    I = PL['intro']
    eu = frame_box(-95, -42, -30, 14, mt=0.3, mb=0.02)
    host = frame_box(HB[0] - 12.5, HB[1], HB[2], HB[3], ml=0.02, mr=0.03, mt=0.17, mb=0.14)
    PL['_host'] = host
    segs = [(-1, I['t_zoom'] + 0.3, eu)]          # (t0, t1, encuadre); el ultimo que empieza manda
    for r in ROUNDS:
        for it in r['items']:
            lb = loc_box(it['iso']); w, h = lb[2] - lb[0], lb[3] - lb[1]
            if it['kind'] == 'fit':
                cx = HB[0] - 4.6 - w / 2; cy = HCY - 0.6
                it['place'] = (cx, cy)
                bx = (min(HB[0], cx - w / 2) - 0.5, min(HB[1], cy - h / 2) - .3, HB[2] + .3, max(HB[3], cy + h / 2) + .3)
                c = frame_box(bx[0], bx[1], bx[2], bx[3], ml=0.03, mr=0.03, mt=0.17, mb=0.14)
                if c[2] < host[2]: segs.append((it['t_in'] - 0.3, it['t_fly1'] + 0.1, c))
            else:
                it['place'] = (HCX + .3, HCY)
                cx, cy = it['place']
                x0 = min(HB[0], cx - w / 2); x1 = max(HB[2], cx + w / 2); y0 = min(HB[1], cy - h / 2); y1 = max(HB[3], cy + h / 2)
                c = frame_box(x0, y0, x1, y1, ml=0.08, mr=0.08, mt=0.3, mb=0.08)
                if c[2] > host[2] * 0.92: c = (c[0], c[1], host[2] * 0.92)
                segs.append((it['t_in'] + 0.2, it['t_no1'] - 0.1, c))
    F = PL['final']
    segs.append((F['t_answer'] - 0.2, 1e9, frame_box(HB[0] - 2, HB[1] - 1, HB[2] + 2, HB[3] + 1, mt=0.08, mb=0.08)))
    PL['_segs'] = segs
    fps = 60; n = int((PL['dur'] + 2) * fps) + 1
    T = np.arange(n) / fps
    tgt = np.zeros((n, 3))
    tgt[:] = (host[0], host[1], math.log(host[2]))
    for t0, t1, c in sorted(segs, key=lambda q: q[0]):
        m = (T >= t0) & (T < t1); tgt[m] = (c[0], c[1], math.log(c[2]))
    # gaussiano (sigma 0,5 s) con bordes replicados
    sig = 0.5 * fps; R_ = int(sig * 3.5); k = np.exp(-0.5 * (np.arange(-R_, R_ + 1) / sig) ** 2); k /= k.sum()
    pad = np.concatenate([np.repeat(tgt[:1], R_, 0), tgt, np.repeat(tgt[-1:], R_, 0)])
    sm_ = np.stack([np.convolve(pad[:, j], k, 'valid') for j in range(3)], 1)
    PL['_camtraj'] = sm_
def cam_at(t):
    tr = PL['_camtraj']; f = cl(t * 60, 0, len(tr) - 1.001); i = int(f); u = f - i
    c = tr[i] * (1 - u) + tr[i + 1] * u
    # respiracion lenta de la camara pa que nunca este quieta
    br = 1 + 0.012 * math.sin(t * 0.35)
    return Cam(c[0] + 0.15 * math.sin(t * 0.21), c[1] + 0.1 * math.cos(t * 0.17), math.exp(c[2]) * br)
build_cam()
# ---------------------------------------------------------------- particulas
def particles(it):
    if '_pt' in it: return it['_pt']
    n = it['k1'] - it['k0']; rng = np.random.default_rng(abs(hash(it['iso'])) % 2 ** 31)
    rings = loc_rings(it['iso'], 1e4)
    from shapely.geometry import Polygon, Point
    from shapely.prepared import prep
    from shapely.ops import unary_union
    poly = unary_union([Polygon(r[0], r[1:]).buffer(0) for r in rings]) if rings else Point(0, 0).buffer(0.05)
    if poly.area < 0.003: poly = Point(0, 0).buffer(0.05)
    pp = prep(poly)
    b = poly.bounds; pts = []
    tries = 0
    while len(pts) < n and tries < 200000:
        x, y = rng.uniform(b[0], b[2]), rng.uniform(b[1], b[3]); tries += 1
        if pp.contains(Point(x, y)): pts.append((x, y))
    while len(pts) < n: pts.append(((b[0] + b[2]) / 2, (b[1] + b[3]) / 2))
    pts = np.array(pts, float).reshape(-1, 2) * KLOC
    # que los de la izquierda del pais vayan a las celdas de la izquierda
    order = np.argsort(pts[:, 0] + rng.normal(0, 0.3, n)); pts = pts[order]
    lb = loc_box(it['iso'])
    uv = np.stack([(pts[:, 0] - lb[0]) / max(1e-6, lb[2] - lb[0]), 1 - (pts[:, 1] - lb[1]) / max(1e-6, lb[3] - lb[1])], 1)
    d = it['t_fly1'] - it['t_fly0']
    launch = it['t_fly0'] + np.linspace(0, 1, n) ** 0.9 * d * 0.72 + rng.uniform(0, 0.05, n)
    travel = rng.uniform(0.45, 0.7, n)
    arc = rng.uniform(-1.2, 1.6, n)
    it['_pt'] = (pts, uv, launch, travel, arc, [flag_color(it['iso'], u, v) for u, v in uv])
    return it['_pt']
def hex_arrival(it):
    pts, uv, launch, travel, arc, cols = particles(it)
    return launch + travel
# celda -> (item, tiempo de llegada) por ronda
for r in ROUNDS:
    arr = np.full(NH, 1e9); owner = np.full(NH, -1)
    for j, it in enumerate(r['items']):
        if it['kind'] != 'fit': continue
        a = hex_arrival(it); idx = np.arange(it['k0'], it['k1'])
        arr[HX['order'][it['k0']:it['k1']]] = a; owner[HX['order'][it['k0']:it['k1']]] = j
        cells = HC[HX['order'][it['k0']:it['k1']]]
        it['box'] = (cells[:, 0].min() - HR, cells[:, 1].min() - HR, cells[:, 0].max() + HR, cells[:, 1].max() + HR)
    r['_arr'], r['_own'] = arr, owner
# ---------------------------------------------------------------- caras
def face(cr, x, y, sz, t, look=(0, 0), mood='happy', a=1., blink_seed=0.):
    """ojos grandes blancos con contorno, pupilas, coloretes y boca"""
    ex = sz * 0.36; er = sz * 0.26
    bl = (t * 0.29 + blink_seed) % 1.0; blink = 1.0
    if bl < 0.035: blink = abs(bl / 0.0175 - 1)
    sq = {'happy': 1.0, 'worried': 0.92, 'shock': 1.22, 'squish': 0.75, 'proud': 0.85}.get(mood, 1)
    for sgn in (-1, 1):
        cx = x + sgn * ex
        cr.save(); cr.translate(cx, y); _sc(cr, 1, max(0.08, blink) * sq * 1.15)
        cr.arc(0, 0, er, 0, 2 * math.pi); cr.restore()
        cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(max(1.5, sz * 0.045)); cr.stroke()
        if blink > 0.3:
            pr = er * (0.5 if mood != 'shock' else 0.38)
            px, py = cx + look[0] * er * 0.38, y + look[1] * er * 0.38 + er * 0.08
            cr.save(); cr.translate(px, py); _sc(cr, 1, blink); cr.arc(0, 0, pr, 0, 2 * math.pi); cr.restore()
            cr.set_source_rgba(*INK, a); cr.fill()
            cr.arc(px - pr * 0.3, py - pr * 0.35, pr * 0.32, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, a); cr.fill()
        if mood in ('worried', 'shock', 'squish'):
            cr.set_line_width(max(1.5, sz * 0.05)); cr.set_line_cap(cairo.LINE_CAP_ROUND)
            yy = y - er * 1.35 * sq
            if mood == 'worried':
                cr.move_to(cx + sgn * er * 0.8, yy + er * 0.1); cr.line_to(cx - sgn * er * 0.6, yy - er * 0.35)
            else:
                cr.move_to(cx - er * 0.7, yy - er * 0.15); cr.curve_to(cx - er * .2, yy - er * .5, cx + er * .2, yy - er * .5, cx + er * .7, yy - er * .15)
            cr.set_source_rgba(*INK, a); cr.stroke()
    # coloretes
    for sgn in (-1, 1):
        cr.save(); cr.translate(x + sgn * ex * 1.35, y + er * 1.05); _sc(cr, 1, 0.55); cr.arc(0, 0, er * 0.55, 0, 2 * math.pi); cr.restore()
        cr.set_source_rgba(0.93, 0.45, 0.50, 0.45 * a); cr.fill()
    my = y + er * 1.3; cr.set_line_width(max(1.5, sz * 0.045)); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_source_rgba(*INK, a)
    if mood == 'happy' or mood == 'proud':
        w = er * (0.45 if mood == 'happy' else 0.7)
        cr.move_to(x - w, my); cr.curve_to(x - w * .4, my + w * .9, x + w * .4, my + w * .9, x + w, my); cr.stroke()
    elif mood == 'worried':
        w = er * 0.4; cr.move_to(x - w, my + w * .45); cr.curve_to(x - w * .3, my - w * .25, x + w * .3, my - w * .25, x + w, my + w * .45); cr.stroke()
    elif mood == 'squish':
        w = er * 0.5; cr.move_to(x - w, my);
        for k in range(1, 5): cr.line_to(x - w + 2 * w * k / 4, my + (w * 0.25 if k % 2 else 0))
        cr.stroke()
    else:
        cr.save(); cr.translate(x, my + er * 0.15); _sc(cr, 0.75, 1); cr.arc(0, 0, er * 0.32, 0, 2 * math.pi); cr.restore()
        cr.set_source_rgba(0.35, 0.05, 0.08, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.stroke()
# ---------------------------------------------------------------- dibujo del anfitrion (españa)
def draw_host(cr, cam, t, r, fade_flags=1.):
    rings = host_rings()
    # todo lo de dentro (banderas y rejilla) recortado a la silueta de españa
    cr.save(); cr.save(); cam.mat(cr); cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); path_rings(cr, rings); cr.restore(); cr.clip()
    cr.save(); cam.mat(cr)
    cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    path_rings(cr, [rings[i] for i in range(len(rings))]); cr.set_source_rgb(*GR_F); cr.fill()
    # celdas llenas (por pais con su bandera)
    if r is not None and fade_flags > 0:
        arr, own = r['_arr'], r['_own']
        reset = r.get('t_reset', 1e9)
        for j, it in enumerate(r['items']):
            if it['kind'] != 'fit': continue
            ids = HX['order'][it['k0']:it['k1']]
            done = [i for i in ids if arr[i] <= t]
            if not done: continue
            # vaciado al acabar la ronda: ola de derecha a izquierda
            cr.save(); cr.new_path()
            for i in done:
                x, y = HC[i]; s = HR * 1.02
                ag = t - arr[i]
                if ag < 0.18: s *= 0.35 + 0.65 * eob(ag / 0.18)
                if t > reset:
                    u = (t - reset - (HB[2] - x) / (HB[2] - HB[0]) * 0.55) / 0.3
                    if u >= 1: continue
                    if u > 0: s *= 1 - eoc(u)
                hex_path(cr, x, y, s)
            b = it['box']; cr.set_source(flag_pattern(it['iso'], b[0], b[3], b[2], b[1]))
            # el patron vive en coords del mapa (y hacia arriba): invertimos
            m = cairo.Matrix(); surf = flag(iso2(it['iso']))[0]
            m.translate(b[0], b[3]); m.scale((b[2] - b[0]) / surf.get_width(), -(b[3] - b[1]) / surf.get_height()); m.invert()
            pat = cairo.SurfacePattern(surf); pat.set_filter(cairo.FILTER_GOOD); pat.set_matrix(m); cr.set_source(pat)
            cr.fill_preserve(); cr.restore(); cr.new_path()
    # lineas de la rejilla
    cr.new_path()
    for i in range(NH): hex_path(cr, HC[i, 0], HC[i, 1], HR)
    cr.restore()
    cr.set_line_width(max(1.0, HR * cam.s * 0.13)); cr.set_source_rgba(0.04, 0.30, 0.03, 0.6); cr.stroke()
    cr.restore()   # quita el recorte
    # contorno
    cr.save(); cam.mat(cr); path_rings(cr, rings); cr.restore()
    cr.set_line_width(3.2); cr.set_source_rgb(*GR_O); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
def free_center(t, r):
    """centro y tamaño de la parte verde que queda (pa poner la cara)"""
    if r is None: return HC.mean(0), 1.0
    arr = r['_arr']; free = arr > t
    if t > r.get('t_reset', 1e9) + 0.9: free[:] = True
    if free.sum() < 3: return HC[np.argmax(arr)], 0.25
    c = HC[free].mean(0); f = free.sum() / NH
    # que caiga sobre una celda libre
    d = ((HC[free] - c) ** 2).sum(1); c = HC[free][np.argmin(d)] * 0.6 + c * 0.4
    return c, max(0.38, math.sqrt(f))
_fc = {}
def face_pos(t):
    """posicion y tamaño de la cara: precalculado y suavizado (gaussiano 0,45 s) -> sin saltos"""
    if 'tr' not in _fc:
        fps = 30; n = int((PL['dur'] + 2) * fps) + 1; T = np.arange(n) / fps
        raw = np.zeros((n, 3))
        for i, tt in enumerate(T):
            c, sz = free_center(tt, round_at(tt)); raw[i] = (c[0], c[1], sz)
        sig = 0.45 * fps; R_ = int(sig * 3.5); k = np.exp(-0.5 * (np.arange(-R_, R_ + 1) / sig) ** 2); k /= k.sum()
        pad = np.concatenate([np.repeat(raw[:1], R_, 0), raw, np.repeat(raw[-1:], R_, 0)])
        _fc['tr'] = np.stack([np.convolve(pad[:, j], k, 'valid') for j in range(3)], 1)
    tr = _fc['tr']; f = cl(t * 30, 0, len(tr) - 1.001); i = int(f); u = f - i
    v = tr[i] * (1 - u) + tr[i + 1] * u
    return v[:2], v[2]
# ---------------------------------------------------------------- pais entrante
def draw_country_at(cr, cam, a3, cx, cy, scale=1., a=1., shadow=True, outline=(1, 1, 1), ghost=0.):
    rings = loc_rings(a3, cam.s * scale)
    lb = loc_box(a3)
    cr.save(); cam.mat(cr); cr.translate(cx, cy); _sc(cr, KLOC * scale, KLOC * scale)
    cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); path_rings(cr, rings); cr.restore()
    pth = cr.copy_path()
    if shadow:
        cr.save(); cr.translate(5, 8); cr.new_path(); cr.append_path(pth); cr.set_source_rgba(0, 0, 0, 0.28 * a); cr.fill(); cr.restore()
    cr.new_path(); cr.append_path(pth)
    x0, y0 = cam.p(cx + lb[0] * scale, cy + lb[3] * scale); x1, y1 = cam.p(cx + lb[2] * scale, cy + lb[1] * scale)
    cr.set_source(flag_pattern(a3, x0, y0, x1, y1))
    cr.save(); cr.clip_preserve(); cr.paint_with_alpha(a);
    if ghost > 0: cr.set_source_rgba(1, 1, 1, ghost * a); cr.paint()
    cr.restore()
    cr.set_line_join(cairo.LINE_JOIN_ROUND)
    cr.set_line_width(3.0); cr.set_source_rgba(*outline, 0.95 * a); cr.stroke_preserve()
    cr.set_line_width(1.2); cr.set_source_rgba(*INK, 0.7 * a); cr.stroke()
    return (x0, y0, x1, y1)
def ball(cr, x, y, a3, t, a, k=1.):
    """pais diminuto: anillo que late + bolita con su bandera y cara"""
    if a <= 0.01: return
    ph = (t * 1.6) % 1.0
    cr.arc(x, y, 18 + 40 * ph, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, 0.8 * (1 - ph) * a); cr.set_line_width(3); cr.stroke()
    R = 30 * k; bx, by = x, y - 52 * k
    cr.move_to(x, y - 6); cr.line_to(bx, by + R); cr.set_source_rgba(*INK, 0.7 * a); cr.set_line_width(2.5); cr.stroke()
    cr.save(); cr.arc(bx, by, R, 0, 2 * math.pi); cr.clip()
    cr.set_source(flag_pattern(a3, bx - R * 1.35, by - R, bx + R * 1.35, by + R)); cr.paint_with_alpha(a); cr.restore()
    cr.arc(bx, by, R, 0, 2 * math.pi); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
    face(cr, bx, by - R * 0.05, R * 1.0, t, look=(1, 0), mood='happy', a=a, blink_seed=0.5)
def draw_items(cr, cam, t, r):
    if r is None: return
    for it in r['items']:
        if t < it['t_in'] - 0.05: continue
        if it['kind'] == 'fit':
            if t > it['t_fly1'] + 0.9: continue
            cx, cy = it['place']
            pts, uv, launch, travel, arc, cols = particles(it)
            n = len(pts)
            gone = (launch <= t).sum() / max(1, n)
            ap = pop(t, it['t_in'], 0.45)
            sc = 0.6 + 0.4 * ap
            a = cl(ap * 1.5) * (1 - sm((t - it['t_fly1'] + 0.3) / 0.6))
            if a > 0.01:
                bb = draw_country_at(cr, cam, it['iso'], cx, cy, sc, a, ghost=0.55 * sm(gone))
                apx = GEO[it['iso']]['locarea'] * (KLOC * cam.s * sc) ** 2
                if apx < 1600 or (bb[2] - bb[0] < 40 and bb[3] - bb[1] < 40):
                    ball(cr, *cam.p(cx, cy), it['iso'], t, cl(ap * 1.5) * (1 - sm((t - it['t_fly1'] + 0.35) / 0.4)), sc)
                # caritas en el pais (si tiene tamaño)
                pw = bb[2] - bb[0]
                if pw > 70 and gone < 0.5 and GEO[it['iso']]['locarea'] * (KLOC * cam.s * sc) ** 2 >= 1600:
                    fx, fy = cam.p(cx, cy); face(cr, fx, fy, min(70, pw * 0.22), t, look=(1, 0), mood='happy', a=a * (1 - gone * 2), blink_seed=0.3)
            # particulas en vuelo
            for i in range(n):
                if t < launch[i] or t > launch[i] + travel[i]: continue
                u = (t - launch[i]) / travel[i]; e = smt(u)
                sx, sy = cx + pts[i, 0], cy + pts[i, 1]
                hx, hy = HC[HX['order'][it['k0'] + i]]
                x = sx + (hx - sx) * e; y = sy + (hy - sy) * e + arc[i] * math.sin(math.pi * e) * 1.2
                px, py = cam.p(x, y); rr = HR * cam.s * (0.9 + 0.1 * e)
                hex_path(cr, px, py, rr); cr.set_source_rgb(*cols[i]); cr.fill_preserve()
                cr.set_source_rgba(0, 0, 0, 0.25); cr.set_line_width(0.8); cr.stroke()
        else:
            if t > it['t_no1'] + 0.6: continue
            cx, cy = it['place']
            ap = pop(t, it['t_in'] + 0.15, 0.6); a = cl(ap * 1.4) * (1 - sm((t - it['t_no1']) / 0.5))
            if a <= 0.01: continue
def draw_nocabe_overlay(cr, cam, t, it):
    """pais que no cabe: encima de españa a escala real + oscurecido + cartel"""
    cx, cy = it['place']
    ap = pop(t, it['t_in'] + 0.2, 0.6); a = cl(ap * 1.4) * (1 - sm((t - it['t_no1']) / 0.5))
    if a <= 0.01: return
    bb = draw_country_at(cr, cam, it['iso'], cx, cy, 0.55 + 0.45 * ap, a)
    pw = bb[2] - bb[0]
    fx, fy = cam.p(cx, cy)
    face(cr, fx, fy, cl(pw * 0.12, 30, 90), t, look=(0, 0.3), mood='proud', a=a, blink_seed=0.7)
# ---------------------------------------------------------------- HUD
def hud(cr, t, r, dim=0.):
    if r is None: return
    A = cl((t - r['t0'] - 0.6) / 0.4) if r.get('show_hud', True) else 0
    ri = ROUNDS.index(r)
    if ri + 1 < len(ROUNDS): A *= cl((ROUNDS[ri + 1]['t0'] - 0.05 - t) / 0.45)   # se va suave antes de la ronda siguiente
    if A <= 0: return
    # arriba izquierda: ronda
    lab = r['tag']; nm = r['name']
    w1 = tw(cr, lab, 26) + 26; w2 = tw(cr, nm, 28)
    card(cr, 22, 20, w1 + w2 + 42, 58, A, r=12)
    rrect(cr, 34, 30, w1, 38, 9); cr.set_source_rgba(*BLUE, A); cr.fill()
    text(cr, lab, 34 + 13, 59, 26, (1, 1, 1), A)
    text(cr, nm, 34 + w1 + 12, 60, 28, INK, A)
    # arriba derecha: contador
    st = fill_state(t, r)
    x0, y0, cw, ch = 1568, 20, 330, 170
    card(cr, x0, y0, cw, ch, A, r=16)
    text(cr, 'DENTRO DE PERÚ', x0 + 20, y0 + 58, 27, INK, A)
    bump = 1 + 0.35 * max(0, 1 - (t - st['t_last']) / 0.3) if st['t_last'] > 0 else 1
    font(cr, 52 * bump); e = cr.text_extents(str(st['n']))
    text(cr, str(st['n']), x0 + cw - 18 - e[4], y0 + 66 + (bump - 1) * 18, 52 * bump, INK, A)
    flagbox(cr, 'PER', x0 + 20, y0 + 70, 27, 19, A, r=3)
    bx, by, bw, bh = x0 + 20, y0 + 98, cw - 40, 30
    rrect(cr, bx, by, bw, bh, 9); cr.set_source_rgba(0.9, 0.9, 0.9, A); cr.fill()
    p = st['pct_draw']; col = RED if st['no'] else (ORANGE if p > 90 else GREEN)
    if p > 0:
        rrect(cr, bx, by, max(18, bw * min(1, p / 100)), bh, 9); cr.set_source_rgba(*col, A); cr.fill()
    rrect(cr, bx, by, bw, bh, 9); cr.set_source_rgba(*INK, A); cr.set_line_width(2.5); cr.stroke()
    lbl = (pct(st['pct_txt']) + ' · ¡NO CABE!') if st['no'] else (pct(st['pct_txt']) + ' LLENO')
    text(cr, lbl, bx + bw / 2, by + 23, 21, INK, A, anchor='c')
    text(cr, (km(st['free']) + ' libres'), x0 + 20, y0 + 152, 17, (0.25, 0.25, 0.28), A)
    # abajo izquierda: escala + pais actual
    card(cr, 22, 990, 120, 68, A, r=12)
    cr.save(); hex_path(cr, 44, 1013, 9); cr.set_source_rgba(*INK, A); cr.fill(); cr.restore()
    text(cr, '1 HEX', 58, 1021, 20, INK, A); text(cr, f'= {fmt(UNIT)} km²', 34, 1046, 15, INK, A)
    cur = st['cur']
    if cur is not None:
        it = cur; k = pop(t, it['t_in'], 0.35)
        nm = CO[it['iso']]['es'].upper(); w = max(tw(cr, nm, 30), tw(cr, km(CO[it['iso']]['area']), 18)) + 190
        cr.save(); cr.translate(158, 1024); _sck(cr, k); cr.translate(-158, -1024)
        card(cr, 158, 982, w, 76, A, fill=(1, 0.98, 0.92), r=12)
        flagbox(cr, it['iso'], 176, 996, 70, 48, A, r=5)
        text(cr, nm, 262, 1022, 30, INK, A)
        text(cr, km(CO[it['iso']]['area']), 262, 1047, 18, (0.25, 0.25, 0.28), A)
        res = it['kind']
        tres = it['t_fly1'] - 0.2 if res == 'fit' else it['t_card']
        if t >= tres:
            q = pop(t, tres, 0.3); cx, cy = 158 + w - 40, 1020
            cr.arc(cx, cy, 22 * q, 0, 2 * math.pi); cr.set_source_rgba(*(GREEN if res == 'fit' else RED), A); cr.fill_preserve()
            cr.set_source_rgba(*INK, A); cr.set_line_width(2.5); cr.stroke()
            cr.set_line_width(4); cr.set_source_rgba(1, 1, 1, A); cr.set_line_cap(cairo.LINE_CAP_ROUND)
            if res == 'fit':
                cr.move_to(cx - 9 * q, cy); cr.line_to(cx - 2 * q, cy + 8 * q); cr.line_to(cx + 10 * q, cy - 8 * q); cr.stroke()
            else:
                cr.move_to(cx - 7 * q, cy - 7 * q); cr.line_to(cx + 7 * q, cy + 7 * q); cr.move_to(cx + 7 * q, cy - 7 * q); cr.line_to(cx - 7 * q, cy + 7 * q); cr.stroke()
        cr.restore()
    # abajo derecha: siguen
    nxt = [it for it in r['items'] if it['t_in'] > t + 0.05][:3]
    if nxt:
        w = 120 + 62 * len(nxt)
        x = W - 22 - w
        card(cr, x, 998, w, 60, A, r=12)
        text(cr, 'SIGUEN', x + 16, 1037, 22, (0.35, 0.35, 0.38), A)
        for k, it in enumerate(nxt): flagbox(cr, it['iso'], x + 108 + 62 * k, 1011, 52, 34, A, r=4)
def fill_state(t, r):
    n = 0; cum = 0.; cur = None; tl = -1; no = False
    for it in r['items']:
        if t >= it['t_in']: cur = it
        if it['kind'] == 'fit':
            tf = it['t_fly1'] - 0.15
            if t >= tf: n += 1; cum += CO[it['iso']]['area']; tl = max(tl, tf)
            elif t >= it['t_fly0']:
                u = smt((t - it['t_fly0']) / (tf - it['t_fly0'])); cum += CO[it['iso']]['area'] * u
        else:
            if it['t_card'] <= t <= it['t_no1'] + 0.2: no = True
    if t > r.get('t_reset', 1e9) + 0.3:
        u = sm((t - r['t_reset'] - 0.3) / 0.6); cum *= 1 - u
        if u >= 1: n = 0
    free = A_HOST - cum
    p = cum / A_HOST * 100; ptxt = p
    if no and cur is not None:
        ptxt = (cum + CO[cur['iso']]['area']) / A_HOST * 100; p = 100
    return {'n': n, 'pct_draw': p, 'pct_txt': ptxt, 'free': max(0, free), 'cur': cur, 't_last': tl, 'no': no}
def nocabe_card(cr, t, it, r):
    a = win(t, it['t_card'], it['t_no1'], 0.2, 0.35)
    if a <= 0: return
    k = pop(t, it['t_card'], 0.4)
    st_cum = sum(CO[x['iso']]['area'] for x in r['items'] if x['kind'] == 'fit' and x['t_fly1'] < it['t_in'])
    free = A_HOST - st_cum; over = CO[it['iso']]['area'] - free
    nm = CO[it['iso']]['es'].upper() + ' NO CABE'
    l1 = 'SOBRAN ' + km(over); l2 = f'solo quedaban {km(free)} libres' if st_cum > 0 else f'es {fmt(CO[it["iso"]]["area"] / A_HOST, 1)} veces Perú'
    w = max(tw(cr, nm, 64) + 120, tw(cr, l1, 40) + 60, tw(cr, l2, 30) + 60)
    x = W / 2 - w / 2; y = 120
    cr.save(); cr.translate(W / 2, y + 90); _sck(cr, k); cr.translate(-W / 2, -(y + 90))
    card(cr, x, y, w, 182, a, r=16)
    tx = W / 2 - (tw(cr, nm, 64) + 100) / 2
    flagbox(cr, it['iso'], tx, y + 22, 82, 56, a, r=6)
    text(cr, nm, tx + 100, y + 75, 64, RED, a)
    text(cr, l1, W / 2, y + 125, 40, INK, a, anchor='c')
    text(cr, l2, W / 2, y + 163, 30, (0.20, 0.58, 0.18), a, anchor='c')
    cr.restore()
def badge(cr, t, b):
    a = win(t, b['t0'], b['t1'], 0.15, 0.3)
    if a <= 0: return
    k = pop(t, b['t0'], 0.4); col = {'g': (0.45, 0.85, 0.45), 'y': YEL, 'o': ORANGE, 'r': (1, .45, .45)}[b.get('c', 'g')]
    x, y = b.get('x', 330), b.get('y', 170)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(-4)); _sck(cr, k)
    w = tw(cr, b['text'], 30) + 40
    card(cr, -w / 2, -28, w, 56, a, fill=col, r=12, bw=3, sh=5)
    text(cr, b['text'], 0, 11, 30, INK, a, anchor='c')
    cr.restore()
def bubble(cr, t, b, anchor):
    a = win(t, b['t0'], b['t1'], 0.15, 0.25)
    if a <= 0: return
    k = pop(t, b['t0'], 0.35); x, y = anchor
    w = tw(cr, b['text'], 30) + 40; h = 58
    bx, by = x + 30, y - 100
    if bx + w > W - 20: bx = x - 30 - w
    cr.save(); cr.translate(x, y - 40); _sck(cr, k); cr.translate(-x, -(y - 40))
    rrect(cr, bx, by, w, h, 14); cr.move_to(x + (12 if bx > x else -12), by + h - 2); cr.line_to(x, y - 30); cr.line_to(x + (34 if bx > x else -34), by + h - 2)
    cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
    rrect(cr, bx + 2, by + 2, w - 4, h - 4, 12); cr.set_source_rgba(1, 1, 1, a); cr.fill()
    text(cr, b['text'], bx + w / 2, by + 40, 30, INK, a, anchor='c')
    cr.restore()
# ---------------------------------------------------------------- intro, rondas, final
def title_es(cr, t, I, a):
    k = pop(t, I['t_title'], 0.5)
    if k <= 0 or a <= 0: return
    cr.save(); cr.translate(W / 2, 260); _sck(cr, k); cr.translate(-W / 2, -260)
    text(cr, '¿CUÁNTOS PAÍSES CABEN', W / 2, 205, 100, (1, 1, 1), a, anchor='c', outline=7, shadow=9)
    # DENTRO DE ESPAÑA? con ESPAÑA en rojo y amarillo
    parts = [('DENTRO DE ', YEL), ('PE', RED), ('R', (1, 1, 1)), ('Ú', RED), ('?', YEL)]
    tot = sum(tw(cr, s, 128) for s, _ in parts); x = W / 2 - tot / 2
    for s, c in parts: x += text(cr, s, x, 345, 128, c, a, outline=8, shadow=10)
    cr.restore()
def rule(cr, t, I):
    a = win(t, I['t_rule'], I['t_ask'] - 0.1, 0.2, 0.3)
    if a <= 0: return
    k = pop(t, I['t_rule'], 0.4); s_ = 'CABE SI SU SUPERFICIE ENTRA EN EL HUECO LIBRE'
    w = tw(cr, s_, 38) + 60
    cr.save(); cr.translate(W / 2, 960); cr.rotate(math.radians(-1.5)); _sck(cr, k)
    card(cr, -w / 2, -36, w, 72, a, fill=YEL, r=12, bw=3.5)
    text(cr, s_, 0, 14, 38, INK, a, anchor='c'); cr.restore()
def round_card(cr, t, r):
    a = win(t, r['t0'], r['t0'] + r.get('card_dur', 2.6), 0.2, 0.35)
    if a <= 0: return
    k = pop(t, r['t0'], 0.45); cx, cy = r.get('card_xy', (330, 560))
    nm = r['name']; lines = r.get('card_lines', [nm])
    w = max(tw(cr, l, 56) for l in lines) + 80; h = 70 + 62 * len(lines)
    cr.save(); cr.translate(cx, cy); _sck(cr, k)
    card(cr, -w / 2, -h / 2, w, h, a, r=14, bw=4)
    text(cr, r['tag'], 0, -h / 2 + 44, 28, BLUE, a, anchor='c')
    for i, l in enumerate(lines): text(cr, l, 0, -h / 2 + 104 + 62 * i, 56, INK, a, anchor='c')
    cr.restore()
def info_card(cr, t, I):
    a = win(t, I['t_info'], I['t_ask'], 0.25, 0.3)
    if a > 0:
        k = pop(t, I['t_info'], 0.45)
        l1 = 'PERÚ · ' + km(A_HOST); l2 = f'1 HEX = {fmt(UNIT)} km² · {fmt(NH)} HEXÁGONOS'
        w = max(tw(cr, l1, 60) + 120, tw(cr, l2, 30) + 80); x = W / 2 - w / 2
        cr.save(); cr.translate(W / 2, 140); _sck(cr, k); cr.translate(-W / 2, -140)
        card(cr, x, 70, w, 140, a, r=16)
        tx = W / 2 - (tw(cr, l1, 60) + 92) / 2
        flagbox(cr, 'PER', tx, 98, 72, 50, a, r=5); text(cr, l1, tx + 92, 145, 60, INK, a)
        text(cr, l2, W / 2, 190, 30, (0.20, 0.58, 0.18), a, anchor='c')
        cr.restore()
    a = win(t, I['t_ask'], I['t_ask_end'], 0.25, 0.35)
    if a > 0:
        k = pop(t, I['t_ask'], 0.45)
        cr.save(); cr.translate(W / 2, 150); cr.rotate(math.radians(-1.5)); _sck(cr, k); cr.translate(-W / 2, -150)
        card(cr, W / 2 - 480, 62, 960, 186, a, fill=YEL, r=16, bw=4)
        w = tw(cr, '¿CUÁNTOS CABEN?', 64); text(cr, '¿CUÁNTOS CABEN?', W / 2 - 30, 135, 64, INK, a, anchor='c')
        emoji(cr, '1f914', W / 2 - 30 + w / 2 + 12, 84, 62, a)
        l = 'DEJA TU NÚMERO EN LOS COMENTARIOS'; w2 = tw(cr, l, 32)
        text(cr, l, W / 2 - 22, 182, 32, INK, a, anchor='c'); emoji(cr, '1f447', W / 2 - 22 + w2 / 2 + 8, 154, 36, a)
        text(cr, 'Y AL FINAL LO COMPROBAMOS', W / 2, 222, 30, INK, a, anchor='c')
        cr.restore()
def cta(cr, t, c):
    a = win(t, c['t0'], c['t1'], 0.3, 0.35)
    if a <= 0: return
    cr.set_source_rgba(0.05, 0.10, 0.22, 0.72 * a); cr.paint()
    k = pop(t, c['t0'] + 0.1, 0.5)
    cr.save(); cr.translate(W / 2, H / 2); _sck(cr, k); cr.translate(-W / 2, -H / 2)
    card(cr, W / 2 - 520, 300, 1040, 430, a, fill=(0.10, 0.16, 0.32), r=24, bw=4)
    text(cr, '¿TE ESTÁ GUSTANDO?', W / 2, 270, 40, INK, a, anchor='c', outline=0)
    rrect(cr, W / 2 - 200, 232, 400, 56, 28); cr.set_source_rgba(*YEL, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
    text(cr, '¿TE ESTÁ GUSTANDO?', W / 2, 272, 36, INK, a, anchor='c')
    text(cr, 'Cada vídeo nos lleva MUCHÍSIMO trabajo', W / 2, 385, 46, (1, 1, 1), a, anchor='c')
    text(cr, 'Si te gusta, suscríbete: es gratis y nos ayuda un montón', W / 2, 445, 32, (0.85, 0.9, 1), a, anchor='c')
    clicked = t > c['t_click']
    bw_ = 360; bx = W / 2 - bw_ / 2; by = 500
    rrect(cr, bx, by, bw_, 86, 43); cr.set_source_rgba(*((0.35, 0.35, 0.4) if clicked else RED), a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
    text(cr, '✓ SUSCRITO' if clicked else 'SUSCRIBIRSE', W / 2, by + 58, 44, (1, 1, 1), a, anchor='c')
    emoji(cr, '1f514', bx + bw_ + 30, by + 10, 64, a * (1 if clicked else 0.5))
    # cursor
    u = smt((t - c['t0'] - 0.5) / (c['t_click'] - c['t0'] - 0.5)); mx, my = 1500 + (W / 2 + 60 - 1500) * u, 900 + (by + 55 - 900) * u
    if clicked and t - c['t_click'] < 0.15: mx += 2; my += 3
    cr.move_to(mx, my); cr.rel_line_to(0, 46); cr.rel_line_to(12, -11); cr.rel_line_to(11, 22); cr.rel_line_to(8, -4); cr.rel_line_to(-11, -21); cr.rel_line_to(16, -1); cr.close_path()
    cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(2.5); cr.stroke()
    text(cr, 'Únete a la comunidad del mapa', W / 2, 668, 30, (0.85, 0.9, 1), a, anchor='c')
    cr.restore()
def results(cr, t, F):
    # cartel respuesta
    a = win(t, F['t_answer'], F['t_bars'], 0.25, 0.35)
    if a > 0:
        k = pop(t, F['t_answer'], 0.5)
        cr.save(); cr.translate(W / 2, H / 2); _sck(cr, k); cr.translate(-W / 2, -H / 2)
        card(cr, W / 2 - 400, 360, 800, 300, a, r=18, bw=4)
        text(cr, 'LA RESPUESTA', W / 2, 425, 40, BLUE, a, anchor='c')
        n = F['n']; nn = int(round(n * smt((t - F['t_answer'] - 0.2) / 1.2)))
        text(cr, f'{nn} PAÍSES', W / 2, 545, 120, (0.30, 0.78, 0.25), a, anchor='c', outline=6)
        text(cr, 'CABEN DENTRO DE PERÚ', W / 2, 615, 44, INK, a, anchor='c')
        cr.restore()
    a = win(t, F['t_bars'], F['t_list'], 0.25, 0.35)
    if a > 0:
        k = pop(t, F['t_bars'], 0.45)
        cr.save(); cr.translate(W / 2, H / 2); _sck(cr, k); cr.translate(-W / 2, -H / 2)
        rows = F['bars']; h = 110 + 66 * len(rows); y0 = H / 2 - h / 2
        card(cr, W / 2 - 480, y0, 960, h, a, r=18, bw=4)
        text(cr, f'DE DÓNDE SON LOS {F["n"]}', W / 2, y0 + 64, 46, INK, a, anchor='c')
        mx = max(v for _, v, _ in rows)
        for i, (nm, v, col) in enumerate(rows):
            yy = y0 + 100 + 66 * i; ti = F['t_bars'] + 0.4 + i * 0.35; u = eoc((t - ti) / 0.6)
            text(cr, nm, W / 2 - 440, yy + 36, 30, INK, a)
            bx = W / 2 - 120; bw = 470
            rrect(cr, bx, yy + 8, bw, 36, 10); cr.set_source_rgba(0.9, 0.9, 0.9, a); cr.fill()
            if u > 0: rrect(cr, bx, yy + 8, max(20, bw * v / mx * u), 36, 10); cr.set_source_rgba(*col, a); cr.fill()
            rrect(cr, bx, yy + 8, bw, 36, 10); cr.set_source_rgba(*INK, a); cr.set_line_width(2.5); cr.stroke()
            text(cr, str(int(round(v * u))), W / 2 + 440, yy + 38, 34, INK, a, anchor='r')
        cr.restore()
    a = win(t, F['t_list'], F['t_outro'], 0.25, 0.35)
    if a > 0:
        k = pop(t, F['t_list'], 0.45)
        cr.save(); cr.translate(W / 2, H / 2); _sck(cr, k); cr.translate(-W / 2, -H / 2)
        rows = F['list']; h = 120 + 70 * len(rows); y0 = H / 2 - h / 2
        card(cr, W / 2 - 430, y0, 860, h, a, r=18, bw=4)
        text(cr, '¿CUÁNTAS VECES CABE EN TU PAÍS?', W / 2, y0 + 66, 44, INK, a, anchor='c')
        for i, row in enumerate(rows):
            ti = row['t']; q = pop(t, ti, 0.35)
            if q <= 0: continue
            yy = y0 + 104 + 70 * i
            cr.save(); cr.translate(W / 2, yy + 30); _sc(cr, 1, q); cr.translate(-W / 2, -(yy + 30))
            flagbox(cr, row['iso'], W / 2 - 390, yy + 8, 62, 42, a, r=4)
            text(cr, row['label'], W / 2 - 310, yy + 44, 34, INK, a)
            text(cr, '×' + fmt(row['x'], 1), W / 2 + 390, yy + 46, 42, GREEN if row['c'] == 'g' else RED, a, anchor='r')
            cr.restore()
        cr.restore()
    a = win(t, F['t_outro'], 1e9, 0.35, 0)
    if a > 0:
        k = pop(t, F['t_outro'], 0.5)
        cr.save(); cr.translate(W / 2, 520); _sck(cr, k); cr.translate(-W / 2, -520)
        text(cr, '¿QUÉ PAÍS', W / 2, 470, 100, (1, 1, 1), a, anchor='c', outline=7, shadow=9)
        text(cr, 'RELLENAMOS AHORA?', W / 2, 590, 110, YEL, a, anchor='c', outline=7, shadow=9)
        emoji(cr, '1f447', W / 2 - 160, 630, 56, a); text(cr, '¡COMENTA!', W / 2 + 30, 676, 46, (1, 1, 1), a, anchor='c', outline=4)
        emoji(cr, '1f447', W / 2 + 160, 630, 56, a)
        cr.restore()
# ---------------------------------------------------------------- fotograma
HOSTFACE = [(W / 2, H / 2)]
def bubble_anchor(t, b, cam, r):
    if b['who'] == 'host': return HOSTFACE[0]
    if r is not None:
        for it in r['items']:
            if it['iso'] == b['who'] and 'place' in it: return cam.p(it['place'][0], it['place'][1] + 0.5)
    return HOSTFACE[0]
def frame(t):
    buf = ocean().copy()
    surf = cairo.ImageSurface.create_for_data(memoryview(buf.reshape(-1)), cairo.FORMAT_ARGB32, W, H, W * 4)
    cr = cairo.Context(surf); cr.set_antialias(cairo.ANTIALIAS_GOOD)
    cam = cam_at(t); I = PL['intro']; F = PL['final']
    draw_map(cr, cam)
    r = round_at(t)
    # intro: españa con su bandera
    if t < I['t_green'] + 0.6:
        fa = 1 - sm((t - I['t_green']) / 0.6)
        draw_host(cr, cam, t, None)
        cr.save(); cam.mat(cr); cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); path_rings(cr, host_rings()); cr.restore()
        x0, y0 = cam.p(HB[0], HB[3]); x1, y1 = cam.p(HB[2], HB[1])
        cr.set_source(flag_pattern('PER', x0, y0, x1, y1)); cr.save(); cr.clip_preserve(); cr.paint_with_alpha(fa); cr.restore()
        cr.set_source_rgba(*GR_O, fa); cr.set_line_width(2.5); cr.stroke()
    else:
        draw_host(cr, cam, t, r)
    # cara de españa
    if t > I['t_green'] - 0.1:
        c, s = face_pos(t); fx, fy = cam.p(*c)
        sz = cam.s * 2.3 * 1.5 * s * (0.4 + 0.6 * pop(t, I['t_green'], 0.5))
        mood = 'happy'; look = (0, 0)
        if r is not None:
            st = fill_state(t, r)
            cur = st['cur']
            if cur is not None and t < (cur.get('t_no1', cur.get('t_fly1', 0)) + 0.3):
                look = (-1, 0.1) if cur['kind'] == 'fit' else (0, -0.5)
            if st['no']: mood = 'shock'
            elif st['pct_draw'] > 88: mood = 'squish'
            elif st['pct_draw'] > 70: mood = 'worried'
        face(cr, fx, fy, sz, t, look, mood)
        HOSTFACE[0] = (fx, fy - sz * 0.2)
    if r is not None: draw_items(cr, cam, t, r)
    # no cabe: oscurecer y pais encima
    hud(cr, t, r)
    dim = 0
    if r is not None:
        for it in r['items']:
            if it['kind'] == 'no' and it['t_in'] - 0.2 <= t <= it['t_no1'] + 0.6:
                d = win(t, it['t_in'] + 0.3, it['t_no1'], 0.4, 0.45)
                cr.set_source_rgba(0.05, 0.12, 0.22, 0.42 * d); cr.paint(); dim = d
                draw_nocabe_overlay(cr, cam, t, it)
    for b in PL['bubbles']:
        if b['t0'] - 0.1 <= t <= b['t1'] + 0.3: bubble(cr, t, b, bubble_anchor(t, b, cam, r))
    if r is not None:
        for it in r['items']:
            if it['kind'] == 'no': nocabe_card(cr, t, it, r)
        round_card(cr, t, r)
    bx, by = cam.p(HB[0] + 1.5, HB[3])
    for b in PL['badges']: b['x'], b['y'] = cl(bx, 260, 1500), cl(by + 10, 150, 900); badge(cr, t, b)
    rule(cr, t, I)
    if t < I['t_title_end'] + 0.5: title_es(cr, t, I, 1 - sm((t - I['t_title_end']) / 0.5))
    info_card(cr, t, I)
    if 'cta' in PL: cta(cr, t, PL['cta'])
    if t >= F['t_answer'] - 0.5:
        d = win(t, F['t_answer'] - 0.2, 1e9, 0.5, 0); cr.set_source_rgba(0.04, 0.12, 0.24, 0.45 * d); cr.paint()
        results(cr, t, F)
    # fundido final
    if t > PL['dur'] - 0.8: cr.set_source_rgba(0, 0, 0, sm((t - PL['dur'] + 0.8) / 0.8)); cr.paint()
    surf.flush()
    return buf[:, :, :3]
if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'still':
        out = sys.argv[2]; ts = [float(x) for x in sys.argv[3:]]
        for t in ts:
            im = frame(t); o = out.replace('.jpg', f'_{t:07.2f}.jpg') if len(ts) > 1 else out
            cv2.imwrite(o, im, [cv2.IMWRITE_JPEG_QUALITY, 90])
    else:
        out, f0, f1 = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
        import time; t0 = time.time()
        for f in range(f0, f1):
            p.stdin.write(np.ascontiguousarray(frame(f / FPS)).tobytes())
            if (f - f0) % 300 == 0: print(f, round(time.time() - t0, 1), flush=True)
        p.stdin.close(); p.wait()
