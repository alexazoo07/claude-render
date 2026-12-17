"""motor del video '¿y si cada pais fuera tan alto como su montaña mas alta?' (globo con paises extruidos)
  python3 render_mont.py still out/x.jpg T1 T2 ...
  python3 render_mont.py video out/x.mp4 F0 F1
todo sale de data/plan.json + data/geo_mont.pkl"""
import sys, os, json, math, pickle, subprocess
import numpy as np, cv2
import fcntl
_lk = open('/tmp/mont_setup.lock', 'w'); fcntl.flock(_lk, fcntl.LOCK_EX)
try:
    import cairocffi as cairo
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'cairocffi'], check=True)
    import cairocffi as cairo
P = os.environ.get('MONT', '/home/claude/mont') + '/'
def _fonts():
    if 'Lilita' not in subprocess.run(['fc-list'], capture_output=True, text=True).stdout:
        d = os.path.expanduser('~/.fonts'); os.makedirs(d, exist_ok=True)
        for f in os.listdir(P + 'fonts'): subprocess.run(['cp', P + 'fonts/' + f, d])
        subprocess.run(['fc-cache', '-f'])
_fonts()
fcntl.flock(_lk, fcntl.LOCK_UN)
W, H, FPS = 1920, 1080, 60
FLAGS = os.environ.get('FLAGS', '/home/claude/qt/data/flags') + '/'
G = pickle.load(open(P + 'data/geo_mont.pkl', 'rb'))
PL = json.load(open(P + 'data/plan.json'))
FONT = 'Lilita One'
INK = (0.10, 0.09, 0.14)
def hpx(m, R): return m / 6961. * 96. * (R / 400.) ** 0.55   # altura en pixeles: crece menos que el zoom (de cerca no hay paredes gigantes)
D2R = math.pi / 180
# ---------------------------------------------------------------- utilidades
def cl(x, a=0., b=1.): return a if x < a else b if x > b else x
def sm(x): x = cl(x); return x * x * (3 - 2 * x)
def smt(x): x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10)
def eob(x, c=1.7): x = cl(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def eoc(x): x = cl(x); return 1 - (1 - x) ** 3
def win(t, a, b, fi=0.25, fo=0.25):
    if t < a or t > b: return 0.
    return min(cl((t - a) / fi) if fi else 1, cl((b - t) / fo) if fo else 1)
def fmt(n): return f'{int(round(n)):,}'.replace(',', '.')
def _sc(cr, x, y):
    if abs(x) < 0.03 or abs(y) < 0.03: cr.scale(0.03, 0.03); cr.rectangle(0, 0, 0, 0); cr.clip(); return
    cr.scale(x, y)
def rrect(cr, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
def font(cr, sz): cr.select_font_face(FONT); cr.set_font_size(sz)
def tw(cr, s, sz): font(cr, sz); return cr.text_extents(s)[4]
def otext(cr, s, x, y, sz, fill=(1, 1, 1), a=1., anchor='c', ow=None, grad=None, shadow=True):
    """texto con contorno grueso oscuro (estilo de la referencia). grad = (col_arriba, col_abajo)"""
    font(cr, sz); e = cr.text_extents(s); w = e[4]
    x0 = x - w / 2 if anchor == 'c' else x - w if anchor == 'r' else x
    ow = sz * 0.2 if ow is None else ow
    cr.save(); cr.new_path()
    if shadow:
        cr.move_to(x0 + sz * 0.05, y + sz * 0.08); cr.text_path(s)
        cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_line_width(ow * 2); cr.set_source_rgba(0, 0, 0, 0.35 * a); cr.stroke_preserve(); cr.fill(); cr.new_path()
    cr.move_to(x0, y); cr.text_path(s)
    cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_line_width(ow * 2); cr.set_source_rgba(*INK, a); cr.stroke_preserve()
    if grad:
        g = cairo.LinearGradient(0, y - sz * 0.75, 0, y)
        g.add_color_stop_rgba(0, *grad[0], a); g.add_color_stop_rgba(1, *grad[1], a); cr.set_source(g)
    else: cr.set_source_rgba(*fill, a)
    cr.fill(); cr.restore()
    return w
YG = ((1.0, 0.90, 0.30), (1.0, 0.62, 0.08))   # amarillo-naranja de las cifras
YEL = (1.0, 0.80, 0.16)
# ---------------------------------------------------------------- banderas y texturas
_FL = {}
def flag_surf(iso2):
    if iso2 not in _FL:
        p = FLAGS + f'{iso2}_4x3.png'
        _FL[iso2] = cairo.ImageSurface.create_from_png(p) if os.path.exists(p) else None
    return _FL[iso2]
FLAG_ALIAS = {'-99': None}
def mk_wood():
    rng = np.random.default_rng(3); w = 1024; h = 512
    base = np.zeros((h, w, 3), np.float32); x = 0
    while x < w:
        sw = int(rng.integers(5, 22)); c = rng.uniform(0.82, 1.12)
        base[:, x:x + sw] = np.array([0.52, 0.37, 0.24]) * c
        if rng.random() < 0.55: base[:, x:x + 2] *= 0.58      # rendija oscura entre tablas
        else: base[:, x:x + 1] *= 0.75
        x += sw
    n = rng.normal(0, 1, (h // 8, w)).astype(np.float32); n = cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)
    n = cv2.GaussianBlur(n, (1, 0), 0.8) if False else n
    base *= (1 + 0.07 * n)[..., None]                           # veta
    hl = (np.sin(np.arange(w) * 0.9) > 0.97).astype(np.float32)
    base += hl[None, :, None] * 0.05
    img = np.clip(base * 255, 0, 255).astype(np.uint8)
    a = np.dstack([img[:, :, 2], img[:, :, 1], img[:, :, 0], np.full((h, w), 255, np.uint8)]).copy()
    s = cairo.ImageSurface.create_for_data(memoryview(a.reshape(-1)), cairo.FORMAT_ARGB32, w, h, w * 4)
    s._keep = a
    pat = cairo.SurfacePattern(s); pat.set_extend(cairo.EXTEND_REPEAT); pat.set_filter(cairo.FILTER_GOOD)
    return pat
WOOD = mk_wood()
def mk_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.55) / H) ** 2)
    c0 = np.array([0.20, 0.38, 0.62]); c1 = np.array([0.05, 0.12, 0.26])
    k = np.clip(d / 0.75, 0, 1)[..., None]
    img = c0 * (1 - k) + c1 * k
    rng = np.random.default_rng(7)
    for _ in range(260):
        x, y = rng.integers(0, W), rng.integers(0, H); r = rng.uniform(0.3, 1.2)
        cv2.circle(img, (int(x), int(y)), 1 if r > 0.8 else 0, (1, 1, 1), -1)
        img[y, x] = np.minimum(1, img[y, x] + rng.uniform(0.2, 0.6))
    img = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    return np.dstack([img[:, :, 2], img[:, :, 1], img[:, :, 0], np.full((H, W), 255, np.uint8)])
BG = mk_bg()
def mk_waves():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 240, 120); c = cairo.Context(s)
    c.set_source_rgba(1, 1, 1, 0.10); c.set_line_width(2.2); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for (ox, oy) in ((20, 30), (140, 90)):
        c.move_to(ox, oy)
        for k in range(3): c.rel_curve_to(8, -7, 16, -7, 24, 0)
        c.stroke()
    pat = cairo.SurfacePattern(s); pat.set_extend(cairo.EXTEND_REPEAT); return pat
WAVES = mk_waves()
# ---------------------------------------------------------------- camara (ortografica)
class Cam:
    def __init__(s, lon, lat, R, oy=0., ox=0.):
        s.lon, s.lat, s.R, s.oy = lon, lat, R, oy
        s.cx, s.cy = W / 2 + ox, H / 2 + oy
        s.sl, s.cl_ = math.sin(lat * D2R), math.cos(lat * D2R)
    def proj(s, ll):
        lam = (ll[:, 0] - s.lon) * D2R; ph = ll[:, 1] * D2R
        cp = np.cos(ph); x = cp * np.sin(lam); y = s.cl_ * np.sin(ph) - s.sl * cp * np.cos(lam)
        z = s.sl * np.sin(ph) + s.cl_ * cp * np.cos(lam)
        return x, y, z
    def p(s, lon, lat):
        x, y, z = s.proj(np.array([[lon, lat]], np.float64))
        return s.cx + s.R * x[0], s.cy - s.R * y[0], z[0]
def cam_at(t):
    K = PL['cam']
    if t <= K[0]['t']: k = K[0]; return Cam(k['lon'], k['lat'], k['R'], k.get('oy', 0), k.get('ox', 0))
    for a, b in zip(K, K[1:]):
        if t <= b['t']:
            u = (t - a['t']) / max(1e-6, b['t'] - a['t']); u = smt(u) if b.get('ease', 'smt') == 'smt' else sm(u)
            dl = ((b['lon'] - a['lon'] + 180) % 360) - 180
            R = math.exp(math.log(a['R']) * (1 - u) + math.log(b['R']) * u)
            return Cam(a['lon'] + dl * u, a['lat'] + (b['lat'] - a['lat']) * u, R, a.get('oy', 0) + (b.get('oy', 0) - a.get('oy', 0)) * u,
                       a.get('ox', 0) + (b.get('ox', 0) - a.get('ox', 0)) * u)
    k = K[-1]; return Cam(k['lon'], k['lat'], k['R'], k.get('oy', 0), k.get('ox', 0))
# ---------------------------------------------------------------- alturas en el tiempo
RISE = {r['iso']: r for r in PL['rises']}
def height_m(a3, t):
    if G[a3].get('follow'): a3 = G[a3]['follow']
    m = G[a3]['m']; v = 0.
    w = PL.get('wave')
    if w and t < w['t3']:
        # ola de la intro: todo sube por latitud y luego baja
        d = (90 - G[a3]['lp'][1]) / 180 * w['spread']
        up = eob((t - w['t0'] - d) / 0.9, 1.2); dn = 1 - smt((t - w['t2']) / (w['t3'] - w['t2']))
        v = max(v, m * up * dn)
    r = RISE.get(a3)
    if r and t >= r['t0']:
        v = max(v, m * eob((t - r['t0']) / r.get('dur', 1.6), 0.9))
    return v
def count_val(a3, t):
    r = RISE[a3]; return r['m'] * eoc((t - r['t0']) / r.get('dur', 1.6))
# ---------------------------------------------------------------- dibujo del globo
def ring_screen(cam, ring):
    x, y, z = cam.proj(ring.astype(np.float64))
    if z.max() < 0: return None
    back = z < 0
    if back.any():   # puntos de detras: al borde del disco
        n = np.sqrt(x * x + y * y) + 1e-9; x = np.where(back, x / n, x); y = np.where(back, y / n, y)
    X = cam.cx + cam.R * x; Y = cam.cy - cam.R * y
    return np.stack([X, Y], 1), z
def poly(cr, pts):
    cr.move_to(*pts[0])
    for p in pts[1:]: cr.line_to(*p)
    cr.close_path()
def snow_k(m): return cl((m - 3800) / 2500.)
def mk_stripes():
    w = 512; img = np.zeros((4, w, 4), np.uint8); rng = np.random.default_rng(5); x = 0
    while x < w:
        sw = int(rng.integers(6, 20)); a_ = int(rng.uniform(0, 26)); img[:, x:x + sw, 3] = a_; x += sw
        img[:, max(0, x - 1):x, 3] = 70
    s_ = cairo.ImageSurface.create_for_data(memoryview(img.reshape(-1)), cairo.FORMAT_ARGB32, w, 4, w * 4); s_._keep = img
    pat = cairo.SurfacePattern(s_); pat.set_extend(cairo.EXTEND_REPEAT); return pat
STRIPES = mk_stripes()
def raised(a3, t):
    """grupo de dibujo estable (no depende de umbrales que parpadean)"""
    w = PL.get('wave')
    if w and w['t0'] - 0.1 <= t < w['t3']: return True
    if G[a3].get('follow'): a3 = G[a3]['follow']
    r = RISE.get(a3); return bool(r and t >= r['t0'])
DIM = [0., set()]
def draw_world(cr, cam, t, faces):
    R = cam.R
    g = cairo.RadialGradient(cam.cx, cam.cy, R * 0.98, cam.cx, cam.cy, R * 1.12)
    g.add_color_stop_rgba(0, 0.55, 0.80, 1.0, 0.45); g.add_color_stop_rgba(1, 0.55, 0.80, 1.0, 0)
    cr.set_source(g); cr.arc(cam.cx, cam.cy, R * 1.12, 0, 2 * math.pi); cr.fill()
    g = cairo.RadialGradient(cam.cx - R * 0.25, cam.cy - R * 0.3, R * 0.05, cam.cx, cam.cy, R)
    g.add_color_stop_rgb(0, 0.42, 0.72, 0.93); g.add_color_stop_rgb(0.75, 0.30, 0.60, 0.86); g.add_color_stop_rgb(1, 0.20, 0.45, 0.74)
    cr.set_source(g); cr.arc(cam.cx, cam.cy, R, 0, 2 * math.pi); cr.fill_preserve()
    cr.save(); cr.clip_preserve(); cr.set_source(WAVES); cr.fill(); cr.restore(); cr.new_path()
    act = None
    for r in PL['rises']:
        if r['t0'] <= t: act = r['iso']
    fine = R > 850
    items = []; boxes = {}
    for a3, c in G.items():
        RG = c['fine'] if fine else c['rings']
        if not RG: continue
        hm = height_m(a3, t) if a3 != 'ATA' else 0.
        big = int(np.argmax([len(r) for r in RG]))
        rs = ring_screen(cam, RG[big])
        hf = 1.
        if rs is not None:
            zb = rs[1]; fr = zb > 0.02
            if fr.sum() >= 3:
                pf = rs[0][fr]; boxes[a3] = (pf.min(0), pf.max(0))
            hf = sm((zb.min() + 0.02) / 0.22)         # pais tocando el borde del globo: se queda plano (sin saltos)
        hp = hpx(hm, R) * hf
        rz = raised(a3, t) and a3 != 'ATA'
        for i, ring in enumerate(RG):
            rs = ring_screen(cam, ring)
            if rs is None: continue
            pts, z = rs
            if (z > 0.02).sum() < 2: continue
            x0, y0 = pts.min(0); x1, y1 = pts.max(0)
            if x1 < -50 or x0 > W + 50 or y1 < -50 or y0 - hp > H + 50: continue
            if (x1 - x0) < 0.8 and (y1 - y0) < 0.8 and hp < 2: continue
            items.append((y1, a3, i, pts, hp, hm, z, rz))
    items.sort(key=lambda it: (it[7], it[1] == act and it[7], it[0], it[1]))
    lw = cl(R / 900, 0.6, 2.4)
    # sombras de lo levantado
    for y1, a3, i, pts, hp, hm, z, rz in items:
        if hp <= 1.5 or not (z > 0.02).all(): continue
        for f in (0.35, 0.7, 1.0):
            poly(cr, pts + np.array([hp * 0.30 * f, hp * 0.05 * f])); cr.set_source_rgba(0.02, 0.08, 0.20, 0.09); cr.fill()
    for y1, a3, i, pts, hp, hm, z, rz in items:
        c = G[a3]
        top = pts.copy(); top[:, 1] -= hp
        if hp > 1.0:
            fr = z > 0.02
            if len(pts) > 12 and fr.all():
                kk = 3 if len(pts) < 200 else 6
                sp = np.copy(pts)
                for _ in range(2): sp = (np.roll(sp, 1, 0) + np.roll(sp, -1, 0) + sp * 2) / 4
                sp = np.vstack([sp[::max(1, len(sp) // 400)]]) if len(sp) > 800 else sp
                wp = sp
            else: wp = pts
            a = wp; b = np.roll(wp, -1, 0); frw = np.ones(len(wp), bool) if wp is not pts else fr; ok = frw & np.roll(frw, -1)
            sw = a[:, 0] > b[:, 0]
            p1 = np.where(sw[:, None], b, a); p2 = np.where(sw[:, None], a, b)
            def wallpath():
                if fr.all(): poly(cr, wp)
                for k in range(len(a)):
                    if not ok[k] or (abs(p2[k, 0] - p1[k, 0]) < 0.05 and abs(p2[k, 1] - p1[k, 1]) < 0.05): continue
                    cr.move_to(p1[k, 0], p1[k, 1]); cr.line_to(p2[k, 0], p2[k, 1]); cr.line_to(p2[k, 0], p2[k, 1] - hp); cr.line_to(p1[k, 0], p1[k, 1] - hp); cr.close_path()
            wc = G[G[a3]['follow']]['wall'] if G[a3].get('follow') else c['wall']
            wallpath(); cr.set_source_rgb(*(x * 0.80 for x in wc)); cr.fill()
            wallpath(); cr.set_source(STRIPES); cr.fill()
            g = cairo.LinearGradient(0, y1 - hp, 0, y1)
            g.add_color_stop_rgba(0, 1, 1, 1, 0.10); g.add_color_stop_rgba(0.5, 0, 0, 0, 0.0); g.add_color_stop_rgba(1, 0, 0, 0, 0.40)
            wallpath(); cr.set_source(g); cr.fill()
            if DIM[0] > 0 and a3 != act and a3 not in DIM[1]:
                wallpath(); cr.set_source_rgba(0.02, 0.07, 0.18, 0.30 * DIM[0]); cr.fill()
            # aristas: base y los dos lados del prisma
            if fr.all():
                cr.set_line_width(lw * 1.2); cr.set_source_rgba(*INK, 0.75); poly(cr, wp); cr.stroke()
                for k in (int(np.argmin(wp[:, 0])), int(np.argmax(wp[:, 0]))):
                    cr.move_to(wp[k, 0], wp[k, 1]); cr.line_to(wp[k, 0], wp[k, 1] - hp); cr.stroke()
            # nieve (solo los muy altos) o bisel claro
            sk = snow_k(hm); n = len(top)
            th = min(hp * (0.05 + 0.10 * sk), 46) if sk > 0.02 else min(6., hp * 0.3)
            jag = (0.55 + 0.45 * np.abs(np.sin(np.arange(n) * 2.7 + i))) if sk > 0.02 else np.ones(n)
            bot = top.copy(); bot[:, 1] += th * jag
            for k in range(n):
                k2 = (k + 1) % n
                if not (fr[k] and fr[k2]): continue
                cr.move_to(*top[k]); cr.line_to(*top[k2]); cr.line_to(*bot[k2]); cr.line_to(*bot[k]); cr.close_path()
            if sk > 0.02: cr.set_source_rgb(0.95, 0.97, 1.0)
            else: cr.set_source_rgba(1, 1, 1, 0.35)
            cr.fill()
        if a3 == 'ATA': poly(cr, top); cr.set_source_rgb(0.95, 0.91, 0.80); cr.fill_preserve(); cr.set_source_rgba(0.55, 0.5, 0.4, 0.6); cr.set_line_width(lw); cr.stroke(); continue
        fs = flag_surf(c['iso2'])
        poly(cr, top)
        if fs is not None and a3 in boxes:
            (bx0, by0), (bx1, by1) = boxes[a3]
            by0 -= hp; by1 -= hp
            sx = max(bx1 - bx0, 2) / fs.get_width(); sy = max(by1 - by0, 2) / fs.get_height()
            pat = cairo.SurfacePattern(fs); m = cairo.Matrix(); m.translate(bx0, by0); m.scale(sx, sy); m.invert(); pat.set_matrix(m)
            pat.set_filter(cairo.FILTER_GOOD); cr.set_source(pat)
        else: cr.set_source_rgb(*(G[a3]['wall'] if 'wall' in G[a3] else (0.85, 0.85, 0.8)))
        cr.fill_preserve()
        cr.set_line_width(lw * (1.5 if hp > 1.0 else 1.0)); cr.set_source_rgba(*INK, 0.85 if hp > 1.0 else 0.5); cr.stroke()
        if DIM[0] > 0 and a3 != act and a3 not in DIM[1]:
            # resto un poco apagado: el protagonista resalta
            poly(cr, top); cr.set_source_rgba(0.02, 0.07, 0.18, 0.30 * DIM[0]); cr.fill()
    g = cairo.RadialGradient(cam.cx, cam.cy, R * 0.80, cam.cx, cam.cy, R * 1.0)
    g.add_color_stop_rgba(0, 0, 0.05, 0.2, 0); g.add_color_stop_rgba(1, 0, 0.05, 0.2, 0.28)
    cr.set_source(g); cr.arc(cam.cx, cam.cy, R, 0, 2 * math.pi); cr.fill()
    cr.set_source_rgba(*INK, 0.7); cr.set_line_width(3); cr.arc(cam.cx, cam.cy, R, 0, 2 * math.pi); cr.stroke()
# ---------------------------------------------------------------- caras, montañas, cifras
def hf_of(cam, a3):
    c = G[a3]; RG = c['fine'] if cam.R > 850 else c['rings']
    if not RG: return 1.
    big = max(RG, key=len); _, _, z = cam.proj(big.astype(np.float64))
    return sm((z.min() + 0.02) / 0.22)
def anchor_of(cam, a3, t, lonlat=None):
    c = G[a3]; lon, lat = lonlat or c['lp']
    x, y, z = cam.p(lon, lat)
    hp = hpx(height_m(a3, t), cam.R) * hf_of(cam, a3)
    return x, y - hp, z
def face_span(cam, a3):
    (x0, y0, x1, y1) = G[a3]['bbox']
    a, b, _ = cam.p(x0, y0); c2, d, _ = cam.p(x1, y1)
    return math.hypot(c2 - a, d - b)
def ball(cr, x, y, iso2, t, a=1.):
    """pais diminuto: bolita con su bandera y anillo que late"""
    if a <= 0.01: return
    r = 30 * a
    for k in range(2):
        ph = ((t * 0.8) + k * 0.5) % 1.0
        cr.arc(x, y + 46, 10 + 70 * ph, 0, 2 * math.pi); cr.set_source_rgba(1, 0.85, 0.2, 0.8 * (1 - ph) * a); cr.set_line_width(4); cr.stroke()
    cr.move_to(x, y + 46); cr.line_to(x, y + r); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
    fs = flag_surf(iso2)
    cr.save(); cr.arc(x, y, r, 0, 2 * math.pi); cr.clip()
    if fs is not None:
        cr.translate(x - r * 1.35, y - r); cr.scale(r * 2.7 / fs.get_width(), r * 2 / fs.get_height()); cr.set_source_surface(fs, 0, 0); cr.paint_with_alpha(a)
    cr.restore()
    cr.arc(x, y, r, 0, 2 * math.pi); cr.set_source_rgba(*INK, a); cr.set_line_width(4); cr.stroke()
def face_size(cam, a3):
    (x0, y0, x1, y1) = G[a3]['bbox']
    a, b, _ = cam.p((x0 + x1) / 2, (y0 + y1) / 2); c2, d, _ = cam.p(x1, y1)
    span = math.hypot(c2 - a, d - b)
    return cl(span * 0.42, 16, 110)
def eyes(cr, x, y, sz, t, look=(0, 0), mood='look', a=1., seed=0.):
    """ojos grandes de la referencia: blancos con contorno, pupila; 'happy' = ^ ^ ; 'angry' = cejas"""
    ex = sz * 0.30; er = sz * 0.27
    bl = (t * 0.31 + seed) % 1.0; blink = 1.0
    if bl < 0.04: blink = abs(bl / 0.02 - 1)
    lw = max(1.6, sz * 0.06)
    cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
    for sgn in (-1, 1):
        cx = x + sgn * ex
        if mood == 'happy':
            cr.set_line_width(lw * 1.5); cr.set_source_rgba(*INK, a)
            cr.arc(cx, y + er * 0.35, er * 0.62, math.pi * 1.1, math.pi * 1.9); cr.stroke(); continue
        cr.save(); cr.translate(cx, y); _sc(cr, 1, max(0.06, blink) * 1.18); cr.arc(0, 0, er, 0, 2 * math.pi); cr.restore()
        cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(lw); cr.stroke()
        if blink > 0.3:
            pr = er * (0.46 if mood != 'shock' else 0.32)
            px, py = cx + look[0] * er * 0.42, y + look[1] * er * 0.42
            cr.save(); cr.translate(px, py); _sc(cr, 1, blink); cr.arc(0, 0, pr, 0, 2 * math.pi); cr.restore(); cr.set_source_rgba(*INK, a); cr.fill()
            cr.arc(px - pr * 0.3, py - pr * 0.35, pr * 0.3, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, a); cr.fill()
        if mood in ('angry', 'proud'):
            cr.set_line_width(lw * 1.3); cr.set_source_rgba(*INK, a); yy = y - er * 1.45
            if mood == 'angry': cr.move_to(cx - sgn * er * 0.9, yy - er * 0.3); cr.line_to(cx + sgn * er * 0.5, yy + er * 0.15)
            else: cr.move_to(cx - er * 0.8, yy); cr.curve_to(cx - er * .3, yy - er * .45, cx + er * .3, yy - er * .45, cx + er * .8, yy)
            cr.stroke()
def peak_marker(cr, x, y, sz, a=1.):
    """triangulo gris con la cima nevada"""
    w = sz; h = sz * 0.85
    cr.move_to(x, y - h); cr.line_to(x + w / 2, y); cr.line_to(x - w / 2, y); cr.close_path()
    cr.set_source_rgba(0.55, 0.57, 0.63, a); cr.fill_preserve(); cr.set_line_width(max(1.5, sz * 0.09)); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.set_source_rgba(*INK, a); cr.stroke()
    cr.move_to(x, y - h); cr.line_to(x + w * 0.19, y - h * 0.62); cr.line_to(x + w * 0.06, y - h * 0.68); cr.line_to(x - w * 0.05, y - h * 0.58); cr.line_to(x - w * 0.19, y - h * 0.62); cr.close_path()
    cr.set_source_rgba(1, 1, 1, a); cr.fill()
def num_label(cr, x, y, val, name, k=1., a=1., unit='m', sz=86):
    cr.save(); cr.translate(x, y); _sc(cr, k, k)
    s = fmt(val) + ' ' + unit
    otext(cr, s, 0, 0, sz, grad=YG, a=a)
    otext(cr, name.upper(), 0, sz * 0.52, sz * 0.40, fill=(1, 1, 1), a=a, ow=sz * 0.065)
    cr.restore()
# ---------------------------------------------------------------- textos de la interfaz
def subtitles(cr, t):
    for c in PL['subs']:
        if c['t0'] - 0.02 <= t < c['t1']:
            ws = c['words']; sz = 66; gap = 18
            wid = [tw(cr, w['w'], sz) for w in ws]; tot = sum(wid) + gap * (len(ws) - 1)
            x = W / 2 - tot / 2; y = H - 78
            k = 1 + 0.10 * (1 - eoc((t - c['t0']) / 0.12))
            cr.save(); cr.translate(W / 2, y); _sc(cr, k, k); cr.translate(-W / 2, -y)
            for w, ww in zip(ws, wid):
                on = w['t0'] <= t < w['t1'] + 0.05 or (w is ws[-1] and t >= w['t0'])
                otext(cr, w['w'], x, y, sz, fill=YEL if on else (1, 1, 1), anchor='l', ow=9)
                x += ww + gap
            cr.restore(); return
def title(cr, t):
    T = PL['title']
    if not (T['t0'] <= t <= T['t1']): return
    a = win(t, T['t0'], T['t1'], 0.01, 0.45)
    lines = [[('¿Y SI CADA ', 0), ('PAÍS', 1), (' FUERA TAN ', 0), ('ALTO', 1)], [('COMO SU ', 0), ('MONTAÑA MÁS ALTA?', 1)]]
    sz = 96
    for li, L in enumerate(lines):
        k = eob((t - T['t0'] - li * 0.12) / 0.45)
        tot = sum(tw(cr, s, sz) for s, _ in L); x = -tot / 2; y = 128 + li * 104
        cr.save(); cr.translate(W / 2, y - 30); _sc(cr, k, k); cr.translate(0, 30)
        for s, hi in L:
            x += otext(cr, s, x, 0, sz, fill=YEL if hi else (1, 1, 1), anchor='l', a=a, ow=13)
        cr.restore()
def bubble(cr, t, b, ax, ay):
    k = eob((t - b['t0']) / 0.3); a = 1 - sm((t - b['t1']) / 0.25)
    if k <= 0.01 or a <= 0: return
    txt = b['text'].upper(); sz = 44
    # partir en 2 lineas si es largo
    words = txt.split(); lines = [txt]
    if len(txt) > 20:
        best = None
        for i in range(1, len(words)):
            l1, l2 = ' '.join(words[:i]), ' '.join(words[i:]); m = max(len(l1), len(l2))
            if best is None or m < best[0]: best = (m, [l1, l2])
        lines = best[1]
    ws = [tw(cr, l, sz) for l in lines]; bw = max(ws) + 56; bh = len(lines) * sz * 1.08 + 34
    side = b.get('side', 'up')
    bx = cl(ax - bw / 2 + b.get('dx', 0), 20, W - bw - 20)
    by = ay - bh - 46 if side == 'up' else ay + 46
    by = cl(by, 130, 925 - bh)
    cr.save(); cr.translate(ax, ay); _sc(cr, k, k); cr.translate(-ax, -ay)
    tx = cl(ax, bx + 30, bx + bw - 30)
    rrect(cr, bx, by, bw, bh, 22)
    if side == 'up': cr.move_to(tx - 16, by + bh - 1); cr.line_to(tx, by + bh + 28); cr.line_to(tx + 16, by + bh - 1)
    else: cr.move_to(tx - 16, by + 1); cr.line_to(tx, by - 28); cr.line_to(tx + 16, by + 1)
    cr.set_source_rgba(0, 0, 0, 0.25 * a); cr.save(); cr.translate(5, 7); cr.fill_preserve(); cr.restore(); cr.new_path()
    rrect(cr, bx, by, bw, bh, 22); cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(5); cr.stroke()
    if side == 'up':
        cr.move_to(tx - 16, by + bh - 2.5); cr.line_to(tx, by + bh + 28); cr.line_to(tx + 16, by + bh - 2.5)
    else:
        cr.move_to(tx - 16, by + 2.5); cr.line_to(tx, by - 28); cr.line_to(tx + 16, by + 2.5)
    cr.set_source_rgba(1, 1, 1, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(5); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    rrect(cr, bx + 3, by + bh - 18, bw - 6, 15, 7); cr.set_source_rgba(1, 1, 1, a); cr.fill()
    font(cr, sz); cr.set_source_rgba(*INK, a)
    for i, l in enumerate(lines):
        cr.move_to(bx + bw / 2 - ws[i] / 2, by + 17 + sz * 0.86 + i * sz * 1.08); cr.show_text(l)
    cr.restore()
def pin(cr, x, y, label, k, a=1.):
    cr.save(); cr.translate(x, y); _sc(cr, k, k)
    cr.move_to(0, 0); cr.curve_to(-6, -12, -16, -20, -16, -32); cr.arc(0, -32, 16, math.pi, 0); cr.curve_to(16, -20, 6, -12, 0, 0); cr.close_path()
    cr.set_source_rgba(0.88, 0.16, 0.18, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(3.5); cr.stroke()
    cr.arc(0, -32, 6, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, a); cr.fill()
    otext(cr, label, 24, -22, 38, anchor='l', a=a, ow=6)
    cr.restore()
# ---------------------------------------------------------------- HUD
CATS = [(0, 1000, 'MENOS DE 1.000 m', (0.18, 0.75, 0.39)), (1000, 3000, '1.000 - 3.000 m', (1.0, 0.78, 0.15)),
        (3000, 5000, '3.000 - 5.000 m', (1.0, 0.52, 0.15)), (5000, 1e9, 'MÁS DE 5.000 m', (0.93, 0.27, 0.27))]
PANEL = (0.05, 0.10, 0.20)
def panel(cr, x, y, w, h, a=1., r=18):
    rrect(cr, x + 4, y + 6, w, h, r); cr.set_source_rgba(0, 0, 0, 0.25 * a); cr.fill()
    rrect(cr, x, y, w, h, r); cr.set_source_rgba(*PANEL, 0.84 * a); cr.fill_preserve(); cr.set_source_rgba(1, 1, 1, 0.9 * a); cr.set_line_width(3); cr.stroke()
def flagbox(cr, iso2, x, y, w, h, a=1.):
    fs = flag_surf(iso2)
    if fs is None: return
    cr.save(); rrect(cr, x, y, w, h, 6); cr.clip()
    cr.translate(x, y); cr.scale(w / fs.get_width(), h / fs.get_height()); cr.set_source_surface(fs, 0, 0); cr.paint_with_alpha(a); cr.restore()
    rrect(cr, x, y, w, h, 6); cr.set_source_rgba(*INK, a); cr.set_line_width(3); cr.stroke()
def hud(cr, t):
    Hd = PL['hud']; a = sm((t - Hd['t_in']) / 0.6) * (1 - sm((t - Hd['t_out']) / 0.6))
    if a <= 0: return
    ev = [e for e in Hd['events'] if e['t'] <= t]
    # paises vistos + barra
    n = sum(1 for e in ev if e['count']); N = Hd['total']
    panel(cr, 28, 22, 470, 104, a)
    otext(cr, 'PAÍSES VISTOS', 52, 66, 36, anchor='l', a=a, ow=5)
    last = max([e['t'] for e in ev if e['count']], default=-9)
    kb = 1 + 0.18 * (1 - eoc((t - last) / 0.35)) if t - last < 0.35 else 1
    cr.save(); cr.translate(476, 54); _sc(cr, kb, kb); otext(cr, f'{n}/{N}', 0, 12, 46, fill=YEL, anchor='r', a=a, ow=6); cr.restore()
    bx, by, bw, bh = 52, 86, 422, 20
    rrect(cr, bx, by, bw, bh, 10); cr.set_source_rgba(1, 1, 1, 0.15 * a); cr.fill()
    pr = n / max(1, N); prev = sum(1 for e in ev if e['count'] and e['t'] < last) / max(1, N)
    pr = prev + (pr - prev) * eoc((t - last) / 0.6)
    if pr > 0:
        rrect(cr, bx, by, max(bh, bw * pr), bh, 10)
        g = cairo.LinearGradient(0, by, 0, by + bh); g.add_color_stop_rgba(0, 1, 0.9, 0.35, a); g.add_color_stop_rgba(1, 1, 0.62, 0.1, a)
        cr.set_source(g); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(2.5); cr.stroke()
    # el mas alto
    best = None
    for e in ev:
        if best is None or e['m'] > best['m'] + 0.5: best = e
    panel(cr, W - 28 - 500, 22, 500, 104, a)
    otext(cr, 'EL MÁS ALTO', W - 528 + 24, 60, 30, fill=YEL, anchor='l', a=a, ow=5)
    if best:
        kb = 1 + 0.25 * (1 - eoc((t - best['t']) / 0.4)) if t - best['t'] < 0.4 else 1
        cr.save(); cr.translate(W - 528 + 70, 96); _sc(cr, kb, kb)
        flagbox(cr, G[best['iso']]['iso2'], -46, -22, 66, 48, a)
        nm = best['name'].upper()
        fsz = 34 if len(nm) < 14 else 26
        otext(cr, nm, 32, 12, fsz, anchor='l', a=a, ow=5)
        cr.restore()
        otext(cr, fmt(best['m']) + ' m', W - 50, 60, 40, grad=YG, anchor='r', a=a, ow=6)
    # rangos de altura
    cw, ch, gap = 250, 100, 14; x0 = W / 2 - (4 * cw + 3 * gap) / 2; y0 = H - ch - 22
    for k, (lo, hi, lab, col) in enumerate(CATS):
        x = x0 + k * (cw + gap)
        es = [e for e in ev if e['count'] and lo <= e['m'] < hi]
        lt = max([e['t'] for e in es], default=-9)
        kb = 1 + 0.15 * (1 - eoc((t - lt) / 0.35)) if t - lt < 0.35 else 1
        cr.save(); cr.translate(x + cw / 2, y0 + ch / 2); _sc(cr, kb, kb); cr.translate(-(x + cw / 2), -(y0 + ch / 2))
        rrect(cr, x + 4, y0 + 6, cw, ch, 16); cr.set_source_rgba(0, 0, 0, 0.25 * a); cr.fill()
        rrect(cr, x, y0, cw, ch, 16); cr.set_source_rgba(*PANEL, 0.84 * a); cr.fill_preserve(); cr.set_source_rgba(*col, a); cr.set_line_width(5); cr.stroke()
        rrect(cr, x + 10, y0 + 10, cw - 20, 34, 9); cr.set_source_rgba(*col, a); cr.fill()
        otext(cr, lab, x + cw / 2, y0 + 37, 25, a=a, ow=4, shadow=False)
        otext(cr, str(len(es)), x + cw / 2, y0 + 90, 46, a=a, ow=6)
        cr.restore()
def region_banner(cr, t):
    for R_ in PL['regions']:
        if R_['t0'] <= t <= R_['t0'] + 2.8:
            k = eob((t - R_['t0']) / 0.4); a = 1 - sm((t - R_['t0'] - 2.4) / 0.4)
            sz = 64; w = tw(cr, R_['text'], sz) + 80
            cr.save(); cr.translate(W / 2, 200); _sc(cr, k, k)
            rrect(cr, -w / 2 + 5, -50 + 7, w, 96, 20); cr.set_source_rgba(0, 0, 0, 0.3 * a); cr.fill()
            rrect(cr, -w / 2, -50, w, 96, 20); cr.set_source_rgba(1.0, 0.82, 0.18, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(6); cr.stroke()
            font(cr, sz); cr.set_source_rgba(*INK, a); cr.move_to(-tw(cr, R_['text'], sz) / 2, 22); cr.show_text(R_['text'])
            cr.restore()
def bars_panel(cr, t, S):
    a = win(t, S['t0'], S['t1'], 0.4, 0.4)
    if a <= 0: return
    x, y, w, h = S.get('x', 1180), 160, S.get('w', 700), 760
    k = eob((t - S['t0']) / 0.45)
    cr.save(); cr.translate(x + w / 2, y + h / 2); _sc(cr, k, k); cr.translate(-(x + w / 2), -(y + h / 2))
    panel(cr, x, y, w, h, a)
    otext(cr, S['title'], x + w / 2, y + 66, 50, fill=YEL, a=a, ow=7)
    B = S['bars']; n = len(B); bw = (w - 80) / n - 30; mx = max(b['val'] for b in B); base = y + h - 110; top = y + 150
    for i, b in enumerate(B):
        bx = x + 40 + i * (bw + 30) + 15
        kk = eoc((t - b['t']) / 1.1)
        if kk <= 0: continue
        hh = (base - top) * b['val'] / mx * kk
        rrect(cr, bx, base - hh, bw, hh, 12)
        g = cairo.LinearGradient(0, base - hh, 0, base); g.add_color_stop_rgba(0, *[min(1, c * 1.15) for c in b['col']], a); g.add_color_stop_rgba(1, *[c * 0.7 for c in b['col']], a)
        cr.set_source(g); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(4); cr.stroke()
        if b.get('water'):   # mar
            wy = base - (base - top) * b['water'] / mx * kk
            cr.rectangle(bx - 14, wy, bw + 28, base - wy); cr.set_source_rgba(0.2, 0.5, 0.9, 0.55 * a); cr.fill()
            cr.move_to(bx - 14, wy); cr.line_to(bx + bw + 14, wy); cr.set_source_rgba(1, 1, 1, 0.9 * a); cr.set_line_width(3); cr.stroke()
        otext(cr, fmt(b['val'] * kk) + ' m', bx + bw / 2, base - hh - 18, 40, grad=YG, a=a, ow=6)
        otext(cr, b['label'], bx + bw / 2, base + 48, 28, a=a, ow=4)
        if b.get('sub'): otext(cr, b['sub'], bx + bw / 2, base + 82, 22, fill=(0.85, 0.9, 1), a=a, ow=3)
    cr.restore()
def rank_panel(cr, t, S):
    a = win(t, S['t0'], S['t1'], 0.4, 0.5)
    if a <= 0: return
    x, y, w = 1150, 150, 730; rows = S['rows']; rh = 118; h = 120 + rh * len(rows)
    k = eob((t - S['t0']) / 0.45)
    cr.save(); cr.translate(x + w / 2, y + 60); _sc(cr, k, k); cr.translate(-(x + w / 2), -(y + 60))
    panel(cr, x, y, w, h, a)
    otext(cr, S['title'], x + w / 2, y + 72, 52, fill=YEL, a=a, ow=7)
    mx = max(r['m'] for r in rows)
    for i, r in enumerate(rows):
        kk = eob((t - r['t']) / 0.4)
        if kk <= 0: continue
        yy = y + 120 + i * rh
        cr.save(); cr.translate(x + 40, yy + rh / 2); _sc(cr, kk, kk); cr.translate(-(x + 40), -(yy + rh / 2))
        otext(cr, str(r['pos']), x + 56, yy + 72, 56, fill=YEL, a=a, ow=7)
        flagbox(cr, r['iso2'], x + 100, yy + 22, 96, 70, a)
        otext(cr, r['name'], x + 220, yy + 60, 40, anchor='l', a=a, ow=6)
        otext(cr, r['peak'], x + 220, yy + 96, 26, fill=(0.85, 0.9, 1), anchor='l', a=a, ow=4)
        otext(cr, fmt(r['m']) + ' m', x + w - 30, yy + 76, 48, grad=YG, anchor='r', a=a, ow=7)
        cr.restore()
    cr.restore()
# ---------------------------------------------------------------- escena especial: chimborazo vs everest
def equator_scene(cr, cam, t, S):
    a = win(t, S['t0'], S['t1'], 0.5, 0.5)
    if a <= 0: return
    cx, cy = cam.cx, cam.cy; R = cam.R
    # linea del ecuador (proyectada) discontinua
    ll = np.array([[lo, 0.] for lo in np.linspace(cam.lon - 89, cam.lon + 89, 120)])
    x, y, z = cam.proj(ll); X = cx + R * x; Y = cy - R * y
    ka = sm((t - S['t_eq']) / 0.8)
    if ka > 0:
        n = max(2, int(len(X) * ka))
        cr.set_dash([16, 10]); cr.set_line_width(4); cr.set_source_rgba(1, 1, 1, 0.9 * a)
        cr.move_to(X[0], Y[0])
        for i in range(1, n): cr.line_to(X[i], Y[i])
        cr.stroke(); cr.set_dash([])
        otext(cr, 'LÍNEA DEL ECUADOR', cx + R * 0.52, Y[int(len(X) * 0.8)] + 50, 36, a=a * ka, ow=6)
    # centro de la tierra
    kc = eob((t - S['t_c']) / 0.5)
    if kc > 0:
        cr.arc(cx, cy, 13 * kc, 0, 2 * math.pi); cr.set_source_rgba(1, 0.85, 0.2, a); cr.fill_preserve(); cr.set_source_rgba(*INK, a); cr.set_line_width(4); cr.stroke()
        otext(cr, 'CENTRO DE LA TIERRA', cx - R * 0.05, cy + 118, 36, a=a * sm((t - S['t_c']) / 0.4), ow=6)
    for key, a3, ll_, name, km, col in (('t_ch', 'ECU', S['ch'], 'CHIMBORAZO', 6384, (1.0, 0.82, 0.2)), ('t_ev', 'NPL', S['ev'], 'EVEREST', 6382, (1, 1, 1))):
        kk = sm((t - S[key]) / 0.9)
        if kk <= 0: continue
        px, py, _ = anchor_of(cam, a3, t, ll_)
        ex, ey = cx + (px - cx) * kk, cy + (py - cy) * kk
        cr.set_line_width(7); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_source_rgba(*INK, a); cr.move_to(cx, cy); cr.line_to(ex, ey); cr.stroke()
        cr.set_line_width(4); cr.set_source_rgba(*col, a); cr.move_to(cx, cy); cr.line_to(ex, ey); cr.stroke()
        if kk > 0.95:
            peak_marker(cr, px, py, 44, a)
            k2 = eob((t - S[key] - 0.8) / 0.4)
            v = km * eoc((t - S[key] - 0.8) / 1.0)
            lx = px + (-60 if a3 == 'ECU' else 40); ly = py - 120
            lx = cl(lx, 200, W - 200)
            cr.save(); cr.translate(lx, ly); _sc(cr, k2, k2)
            otext(cr, fmt(v) + ' KM', 0, 0, 78, grad=YG if a3 == 'ECU' else ((1, 1, 1), (0.85, 0.88, 0.95)), a=a)
            otext(cr, name, 0, 44, 34, a=a, ow=5)
            cr.restore()
    kb = eob((t - S['t_ban']) / 0.45)
    if kb > 0:
        cr.save(); cr.translate(W / 2, 92); _sc(cr, kb, kb)
        w1 = tw(cr, '¡+2 KM ', 92); w2 = tw(cr, 'MÁS LEJOS!', 92); x0 = -(w1 + w2) / 2
        otext(cr, '¡+2 KM ', x0, 0, 92, fill=YEL, anchor='l', a=a, ow=12); otext(cr, 'MÁS LEJOS!', x0 + w1, 0, 92, anchor='l', a=a, ow=12)
        cr.restore()
# ---------------------------------------------------------------- frame
def frame(t):
    buf = BG.copy()
    surf = cairo.ImageSurface.create_for_data(memoryview(buf.reshape(-1)), cairo.FORMAT_ARGB32, W, H, W * 4)
    cr = cairo.Context(surf); cr.set_antialias(cairo.ANTIALIAS_BEST)
    cam = cam_at(t)
    DIM[0] = 0.; DIM[1] = set()
    cur = [r for r in PL['rises'] if r['t0'] - 0.3 <= t <= r['t_lab1']]
    if cur and not any(S['t0'] - 0.3 <= t <= S['t1'] for S in PL.get('specials', [])):
        r0 = min(r['t0'] for r in cur); DIM[0] = sm((t - r0 + 0.3) / 0.5)
        ln = cur[-1]['line']; DIM[1] = {r['iso'] for r in PL['rises'] if r['line'] == ln}
        DIM[1] |= {b['iso'] for b in PL['bubbles'] if b['t0'] - 0.1 <= t <= b['t1']}
    draw_world(cr, cam, t, None)
    labs = []
    for r in PL['rises']:
        if t < r['t0'] or t > r.get('t_off', 1e9): continue
        a3 = r['iso']; px, py, pz = anchor_of(cam, a3, t, r['peak'])
        if pz < 0.15: continue
        al = 1 - sm((t - r.get('t_lab1', 1e9)) / 0.4)
        ms = cl(cam.R / 1500, 0.7, 1.4) * 46
        if al <= 0 or r.get('nolabel') and al <= 0: continue
        peak_marker(cr, px, py, ms * eob((t - r['t0']) / 0.4), max(0., min(1., al)))
        if al > 0 and not r.get('nolabel'):
            k = eob((t - r['t0']) / 0.45) * r.get('lk', 1.0)
            py_f = py - hpx(r['m'] - height_m(a3, t), cam.R) * hf_of(cam, a3)   # cifra fija a la altura final
            lx = px + r.get('ldx', 0); ly = py_f - ms - 70 + r.get('ldy', 0)
            fx_, fy_, _ = anchor_of(cam, a3, t, r.get('face'))
            fsz = 46 if face_span(cam, a3) < 34 else max(30, face_size(cam, a3) * r.get('fs', 1.0))
            ftop = fy_ - (92 + 34) if face_span(cam, a3) < 34 else fy_ - fsz * 0.5
            if abs(fx_ - lx) < 240 and ly > ftop - 62: ly = ftop - 62    # la cifra no tapa la cara
            lx = cl(lx, 260, W - 260); ly = cl(ly, 190, 860)
            labs.append((lx, ly, count_val(a3, t), r['name'], k, al))
    LABS = labs
    # caras (encima de los marcadores, debajo de las cifras): solo los que importan ahora
    speak = {b['iso'] for b in PL['bubbles'] if b['t0'] - 0.1 <= t <= b['t1']}
    for r in PL['rises']:
        if t < r['t0'] - 0.05 or t > r.get('t_off', 1e9): continue
        a3 = r['iso']
        show = (t <= r['t_lab1'] + 0.4) or a3 in speak
        if not show: continue
        fa = 1 - sm((t - r['t_lab1'] - 0.1) / 0.3) if a3 not in speak else 1.
        fx, fy, fz = anchor_of(cam, a3, t, r.get('face'))
        if fz < 0.15: continue
        sz = face_size(cam, a3) * r.get('fs', 1.0)
        tiny = face_span(cam, a3) < 34
        mood = 'look'; look = (0.3 * math.sin(t * 0.7 + len(a3)), 0)
        for mt in r.get('moods', []):
            if mt[0] <= t <= mt[1]: mood = mt[2]
        if t < r['t0'] + r.get('dur', 1.6) + 0.4: mood = 'happy'
        k = eob((t - r['t0']) / 0.5)
        if tiny:
            ball(cr, fx, fy - 46, G[a3]['iso2'], t, k * fa)
            if k > 0.02: eyes(cr, fx, fy - 46, 34 * k, t, look, mood, a=fa, seed=len(a3) * 0.37)
        elif k > 0.02: eyes(cr, fx, fy, max(sz, 30) * k, t, look, mood, a=fa, seed=len(a3) * 0.37)
    for l in LABS: num_label(cr, *l)
    for p in PL.get('pins', []):
        if p['t0'] <= t <= p['t1']:
            a3 = p['iso']; x, y, z = anchor_of(cam, a3, t, p['ll'])
            pin(cr, x, y, p['label'], eob((t - p['t0']) / 0.4), 1 - sm((t - p['t1'] + 0.3) / 0.3))
    for S in PL.get('specials', []):
        if S['kind'] == 'equator': equator_scene(cr, cam, t, S)
        elif S['kind'] == 'bars': bars_panel(cr, t, S)
        elif S['kind'] == 'rank': rank_panel(cr, t, S)
    for b in PL['bubbles']:
        if b['t0'] - 0.05 <= t <= b['t1'] + 0.3:
            fx, fy, _ = anchor_of(cam, b['iso'], t, b.get('face'))
            sz = face_size(cam, b['iso'])
            bubble(cr, t, b, fx, fy - sz * 0.45)
    title(cr, t)
    hud(cr, t)
    region_banner(cr, t)
    # sin subtitulos (pedido de jordi)
    if t > PL['dur'] - 0.6: cr.set_source_rgba(0, 0, 0, sm((t - PL['dur'] + 0.6) / 0.6)); cr.paint()
    if t < 0.25: cr.set_source_rgba(0, 0, 0, 1 - sm(t / 0.25)); cr.paint()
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
                              '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
        import time; t0 = time.time()
        for f in range(f0, f1):
            p.stdin.write(np.ascontiguousarray(frame(f / FPS)).tobytes())
            if (f - f0) % 300 == 0: print(f, round(time.time() - t0, 1), flush=True)
        p.stdin.close(); p.wait()
