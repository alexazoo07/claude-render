"""2D cartoon presenter: Mexican historian (sombrero, glasses, goatee, vest, serape, book).
Speaks (mouth from voice envelope), blinks, gestures, walks in/out. Drawn with PIL at 2x."""
import math, numpy as np, cv2
from PIL import Image, ImageDraw

D2R = math.pi / 180
POSES = {   # (L_up, L_lo, R_up, R_lo) degrees from hanging down, + = outward / up (lo = extra bend)
    'idle':  (12, 30, 12, 8),
    'talk':  (12, 30, 32, 60),
    'talk2': (34, 70, 14, 10),
    'point': (12, 30, 96, 0),
    'open':  (50, 50, 58, 45),
    'wave':  (12, 30, 122, 28),
    'think': (12, 30, 22, 140),
    'walk':  (18, 30, 20, 10),
}
OUT = (45, 32, 28)            # outline colour (RGB)
SKIN = (226, 170, 125); SKIN_D = (196, 138, 98)
HAIR = (88, 80, 78); BEARD = (96, 88, 86)
SHIRT = (246, 243, 236); VEST = (122, 78, 46)
PANTS = (58, 62, 84); SHOE = (92, 56, 34)
HAT = (226, 186, 112); HAT_D = (176, 128, 64); HAT_RIM = (150, 96, 46)
BOOK = (150, 34, 44)
SERAPE = [(205, 42, 52), (242, 142, 40), (248, 212, 64), (40, 150, 86), (226, 64, 140)]


def lerp(a, b, s): return a + (b - a) * s


def sm(s):
    s = min(max(s, 0.0), 1.0); return s * s * (3 - 2 * s)


class Presenter:
    W0, H0 = 640, 820
    S = 2

    def __init__(self, env, fps_env=100, x=250, y=1050, scale=1.0):
        self.env, self.fe, self.x, self.y, self.sc = env, fps_env, x, y, scale
        self.vis = []; self.poses = []

    def level(self, t):
        i = int(t * self.fe)
        return float(self.env[i]) if 0 <= i < len(self.env) else 0.0

    def pose_at(self, t):
        cur = POSES['idle']; prev_t = -9; prev = cur; name = 'idle'
        for (pt, nm) in self.poses:
            if pt <= t: prev, prev_t, cur, name = cur, pt, POSES[nm], nm
        s = sm((t - prev_t) / 0.4)
        return tuple(lerp(a, b, s) for a, b in zip(prev, cur)), name

    def state(self, t):
        WIN = 1.0
        for (a, b) in self.vis:
            if a - WIN <= t <= b + WIN:
                if t < a:
                    s = (t - (a - WIN)) / WIN; return -(1 - sm(s)) * 560, s * 2.4
                if t > b:
                    s = (t - b) / WIN; return -sm(s) * 560, s * 2.4
                return 0.0, None
        return None, None

    def render(self, t):
        dx, walk = self.state(t)
        if dx is None: return None
        S = self.S; W0, H0 = self.W0, self.H0
        im = Image.new('RGBA', (W0 * S, H0 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        ox, oy = W0 / 2, H0 - 26
        P = lambda p: ((ox + p[0]) * S, (oy + p[1]) * S)
        lvl = self.level(t)
        (lu, ll, ru, rl), nm = self.pose_at(t)
        if walk is not None: lu, ll, ru, rl = POSES['walk']; nm = 'walk'
        if nm in ('talk', 'talk2'):
            w = math.sin(t * 5.1) * 13 * min(1, lvl * 3 + 0.25)
            if nm == 'talk': ru += w; rl += w * 0.8
            else: lu += w; ll += w * 0.8
        if nm == 'wave': rl += 24 * math.sin(t * 9)
        if walk is not None:
            ph = walk * 2 * math.pi; lu += 14 * math.sin(ph); ru -= 14 * math.sin(ph)
        bob = 3 * math.sin(t * 2.0) + lvl * 5
        lean = 2.5 * math.sin(t * 0.8) + (5 if walk is not None else 0)
        hip = np.array([0.0, -232 + bob * 0.3])
        neck = hip + np.array([math.sin(lean * D2R) * 175, -175 + bob * 0.35])
        head = neck + np.array([math.sin(lean * D2R) * 20, -82])

        def line(a, b, w, col, ow=5):
            d.line([P(a), P(b)], fill=OUT, width=int((w + 2 * ow) * S))
            for q in (a, b):
                r = (w / 2 + ow) * S; c = P(q); d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=OUT)
            d.line([P(a), P(b)], fill=col, width=int(w * S))
            for q in (a, b):
                r = w / 2 * S; c = P(q); d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=col)

        def poly(pts, col, ow=5):
            d.polygon([P(q) for q in pts], fill=col, outline=OUT if ow else None, width=int(ow * S) if ow else 0)

        def ell(c, rx, ry, col, ow=5):
            c = P(c); d.ellipse([c[0] - rx * S, c[1] - ry * S, c[0] + rx * S, c[1] + ry * S], fill=col, outline=OUT if ow else None, width=int(ow * S))

        # legs
        sw = 24 * math.sin(walk * 2 * math.pi) if walk is not None else 0
        feet = []
        for side, s2 in ((-1, sw), (1, -sw)):
            h0 = hip + [side * 22, 0]
            a = (side * 5 + s2) * D2R
            kn = h0 + [math.sin(a) * 112, math.cos(a) * 112]
            ft = kn + [math.sin(a * 0.3) * 112, 112]
            line(h0, kn, 40, PANTS); line(kn, ft, 38, PANTS)
            feet.append((ft, side))
        for ft, side in feet:
            ell(ft + [side * 14, 4], 30, 15, SHOE)
        # torso
        sl, sr = neck + [-52, 14], neck + [52, 14]
        hl, hr = hip + [-46, 6], hip + [46, 6]
        poly([sl, sr, hr, hl], SHIRT)
        poly([sl + [2, 2], neck + [-10, 18], hip + [-6, 4], hl + [2, -2]], VEST)
        poly([sr + [-2, 2], neck + [10, 18], hip + [6, 4], hr + [-2, -2]], VEST)
        for k in range(3):
            ell(neck + [0, 52 + k * 36], 4, 4, OUT, 0)
        # serape over left shoulder -> right hip
        a0, a1 = sl + [-6, -4], hr + [4, -18]
        dv = (a1 - a0) / np.linalg.norm(a1 - a0); nv = np.array([-dv[1], dv[0]])
        wdt = 46
        poly([a0 - nv * wdt / 2, a0 + nv * wdt / 2, a1 + nv * wdt / 2, a1 - nv * wdt / 2], SERAPE[0])
        for i, c in enumerate(SERAPE[1:]):
            f0 = -wdt / 2 + wdt * (i + 1) / 5
            d.line([P(a0 + nv * f0), P(a1 + nv * f0)], fill=c, width=int(7 * S))
        for k in range(5):
            q = a1 + nv * (-wdt / 2 + k * wdt / 4)
            d.line([P(q), P(q + dv * 18)], fill=SERAPE[k % 5], width=int(4 * S))
        # belt + bow tie
        poly([hl + [0, -10], hr + [0, -10], hr + [0, 6], hl + [0, 6]], (60, 40, 30), 4)
        poly([hip + [-12, -11], hip + [12, -11], hip + [12, 7], hip + [-12, 7]], (230, 190, 70), 3)
        poly([neck + [0, 14], neck + [-18, 4], neck + [-18, 26]], (190, 30, 40), 3)
        poly([neck + [0, 14], neck + [18, 4], neck + [18, 26]], (190, 30, 40), 3)

        def arm(side, a_up, a_lo):
            sh = neck + [side * 48, 22]
            a1 = a_up * D2R; a2 = (a_up + a_lo) * D2R
            el = sh + [side * math.sin(a1) * 88, math.cos(a1) * 88]
            hd = el + [side * math.sin(a2) * 80, math.cos(a2) * 80]
            line(sh, el, 34, SHIRT); line(el, hd, 31, SHIRT)
            return el, hd, side * a2
        el_l, hd_l, al_ = arm(-1, lu, ll)
        ang = -al_
        c, s_ = math.cos(ang), math.sin(ang)
        R = np.array([[c, -s_], [s_, c]])
        poly([hd_l + R @ np.array(v) for v in ([-30, -40], [30, -40], [30, 34], [-30, 34])], BOOK, 4)
        poly([hd_l + R @ np.array(v) for v in ([22, -36], [30, -40], [30, 34], [22, 30])], (240, 232, 210), 3)
        g0, g1 = hd_l + R @ np.array([-18, -14]), hd_l + R @ np.array([12, -14])
        d.line([P(g0), P(g1)], fill=(230, 190, 70), width=int(4 * S))
        ell(hd_l, 17, 17, SKIN)
        el_r, hd_r, _ = arm(1, ru, rl)
        if nm == 'point':
            fd = (hd_r - el_r) / (np.linalg.norm(hd_r - el_r) + 1e-6)
            line(hd_r, hd_r + fd * 26, 9, SKIN, 4)
        ell(hd_r, 17, 17, SKIN)
        # neck + head
        line(neck + [0, 10], neck + [0, -18], 26, SKIN)
        ell(head + [-62, 6], 13, 17, SKIN); ell(head + [62, 6], 13, 17, SKIN)
        ell(head, 62, 70, SKIN)
        poly([head + [-60, -20], head + [-48, -34], head + [-44, 10], head + [-56, 18]], HAIR, 0)
        poly([head + [60, -20], head + [48, -34], head + [44, 10], head + [56, 18]], HAIR, 0)
        look = 5 if dx == 0 else -6
        blink = (t % 3.9) < 0.12
        for ex in (-24, 24):
            cc = head + [ex + look, -8]
            if blink: d.line([P(cc + [-8, 0]), P(cc + [8, 0])], fill=OUT, width=int(4 * S))
            else: ell(cc, 6, 8, (30, 24, 22), 0); ell(cc + [-2, -3], 2, 2, (255, 255, 255), 0)
            g = P(head + [ex + look * 0.6, -8]); r = 19 * S
            d.ellipse([g[0] - r, g[1] - r, g[0] + r, g[1] + r], outline=(30, 24, 22), width=int(5 * S))
        d.line([P(head + [-6 + look * 0.6, -10]), P(head + [6 + look * 0.6, -10])], fill=(30, 24, 22), width=int(4 * S))
        talking = lvl > 0.08
        for ex in (-24, 24):
            by = -38 - (5 if talking and math.sin(t * 2.7) > 0.7 else 0)
            d.line([P(head + [ex - 13 + look, by + 3]), P(head + [ex + 13 + look, by - 1])], fill=HAIR, width=int(7 * S))
        ell(head + [look * 0.8, 12], 10, 9, SKIN_D, 3)
        mo = min(1.0, lvl * 2.6)
        mc = head + [look * 0.7, 36]
        ell(mc, 12 + 4 * mo, 3 + 11 * mo, (110, 30, 38), 3)
        if mo > 0.3: ell(mc + [0, 3 + 5 * mo], 8, 3 + 3 * mo, (215, 90, 90), 0)
        mx = head + [look * 0.7, 24]
        poly([mx + [-4, -4], mx + [-30, 0], mx + [-40, 12], mx + [-22, 8], mx + [0, 4]], BEARD, 3)
        poly([mx + [4, -4], mx + [30, 0], mx + [40, 12], mx + [22, 8], mx + [0, 4]], BEARD, 3)
        gy = 52 + 4 * mo
        poly([head + [-14 + look * 0.6, gy], head + [14 + look * 0.6, gy], head + [6 + look * 0.6, gy + 26], head + [-6 + look * 0.6, gy + 26]], BEARD, 3)
        # sombrero
        hc = head + [0, -64]
        tilt = -3 + 2 * math.sin(t * 1.1)
        cx, cy = P(hc + [0, 8])
        brim = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(brim)
        bd.ellipse([cx - 150 * S, cy - 30 * S, cx + 150 * S, cy + 30 * S], fill=HAT, outline=OUT, width=int(5 * S))
        bd.ellipse([cx - 138 * S, cy - 24 * S, cx + 138 * S, cy + 24 * S], outline=HAT_RIM, width=int(5 * S))
        for k in range(14):
            a = k / 14 * 2 * math.pi
            px, py = cx + math.cos(a) * 126 * S, cy + math.sin(a) * 20 * S
            bd.ellipse([px - 4 * S, py - 4 * S, px + 4 * S, py + 4 * S], fill=SERAPE[k % 5])
        brim = brim.rotate(tilt, center=(cx, cy), resample=Image.BICUBIC)
        im.alpha_composite(brim)
        d = ImageDraw.Draw(im)
        crown = [hc + [-58, 4], hc + [-50, -50], hc + [-30, -78], hc + [30, -78], hc + [50, -50], hc + [58, 4]]
        poly(crown, HAT)
        poly([hc + [-56, -6], hc + [56, -6], hc + [54, -24], hc + [-54, -24]], (40, 140, 80), 3)
        d.line([P(hc + [-55, -15]), P(hc + [55, -15])], fill=(200, 40, 50), width=int(5 * S))
        d.line([P(hc + [-28, -72]), P(hc + [0, -40]), P(hc + [28, -72])], fill=HAT_D, width=int(4 * S))
        # downsample + white sticker halo + shadow
        a = np.asarray(im.resize((W0, H0), Image.LANCZOS)).astype(np.float32)
        rgb, al = a[..., :3][..., ::-1].copy(), a[..., 3] / 255
        halo = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
        halo = cv2.GaussianBlur(halo, (0, 0), 1.0)
        col = rgb * al[..., None] + 255 * (1 - al[..., None])
        A = np.clip(np.maximum(halo, al), 0, 1)
        shadow = np.zeros((H0, W0), np.float32)
        cv2.ellipse(shadow, (int(ox), int(oy + 4)), (110, 18), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
        shadow = np.maximum(cv2.GaussianBlur(shadow, (0, 0), 9) * 0.5, cv2.GaussianBlur(np.pad(A, ((10, 0), (8, 0)))[:H0, :W0], (0, 0), 10) * 0.35)
        return col, A, shadow, dx, oy

    def draw(self, img, t):
        r = self.render(t)
        if r is None: return
        col, a, shadow, dx, oy = r
        sc = self.sc
        if sc != 1.0:
            col = cv2.resize(col, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
            a = cv2.resize(a, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
            shadow = cv2.resize(shadow, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        h, w_ = a.shape
        x0 = int(self.x + dx * sc - w_ / 2); y0 = int(self.y - oy * sc)
        H, W = img.shape[:2]
        xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w_), min(H, y0 + h)
        if xb <= xa or yb <= ya: return
        cs = (slice(ya - y0, yb - y0), slice(xa - x0, xb - x0))
        sub = img[ya:yb, xa:xb]
        sub *= (1 - shadow[cs][..., None])
        aa = a[cs][..., None]
        sub[:] = sub * (1 - aa) + col[cs] * aa


def envelope(wav, fps=100):
    import soundfile as sf
    a, sr = sf.read(wav)
    if a.ndim > 1: a = a.mean(1)
    hop = sr // fps; n = len(a) // hop
    e = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1))
    e = e / (np.percentile(e, 98) + 1e-9)
    e = np.convolve(e, np.ones(4) / 4, 'same')
    return np.clip(e, 0, 1)
