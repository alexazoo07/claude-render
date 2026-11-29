"""2D cartoon presenter: Mexican historian (sombrero, glasses, goatee, vest, serape, book).
Expressive: mouth shapes from voice (open + width from brightness), teeth/tongue, brows and eyes react to
stressed syllables, head nods, moods, automatic gestures on speech accents, blink, walk in/out."""
import math, numpy as np, cv2
from PIL import Image, ImageDraw

D2R = math.pi / 180
POSES = {   # (L_up, L_lo, R_up, R_lo) degrees from hanging down, + = outward / up (lo = extra bend)
    'idle':  (12, 30, 12, 8),
    'talk':  (12, 30, 34, 62),
    'talk2': (36, 72, 14, 10),
    'point': (12, 30, 96, 0),
    'open':  (52, 52, 60, 48),
    'wave':  (12, 30, 122, 28),
    'think': (12, 30, 22, 140),
    'count': (12, 30, 28, 128),
    'up':    (58, 92, 64, 92),
    'shrug': (40, 112, 44, 112),
    'walk':  (18, 30, 20, 10),
}
AUTO = ['talk', 'open', 'talk2', 'talk', 'count', 'open', 'talk2', 'shrug']
OUT = (45, 32, 28)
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

    def __init__(self, feats, fps_env=100, x=250, y=1050, scale=1.0):
        feats = np.asarray(feats, np.float32)
        if feats.ndim == 1: feats = np.stack([feats, np.full_like(feats, 0.5)])
        self.env, self.zcr = feats[0], feats[1]
        self.fe, self.x, self.y, self.sc = fps_env, x, y, scale
        self.vis = []; self.poses = []; self.moods = [(0, 'happy')]
        e = self.env; d = np.diff(e, prepend=0)
        pk = [i for i in range(2, len(e) - 6) if d[i] > 0.06 and e[i] > 0.3 and d[i] == d[max(0, i - 8):i + 8].max()]
        self.onsets = np.array(pk, np.float32) / fps_env
        sw, last = [], -9
        for o in self.onsets:
            if o - last >= 2.6: sw.append(o); last = o
        self.switch = np.array(sw, np.float32)
        self._ev = None
        # smoothed control signals (100 Hz): mouth with fast attack / slower release, emphasis low-passed
        n = len(e); mouth = np.zeros(n, np.float32); m = 0.0
        for i in range(n):
            k = 0.55 if e[i] > m else 0.25
            m += (e[i] - m) * k; mouth[i] = m
        self.mouth = mouth
        raw = np.zeros(n, np.float32)
        for o in self.onsets:
            i0 = int(o * fps_env); L = np.arange(0, min(80, n - i0))
            raw[i0:i0 + len(L)] += np.exp(-L / 100 * 4.0) * (1 - np.exp(-L / 100 * 25))
        def lowpass(x, k):
            y = np.zeros_like(x); v = 0.0
            for i in range(len(x)):
                v += (x[i] - v) * k; y[i] = v
            return y
        self.ems = np.clip(lowpass(lowpass(raw, 0.12), 0.12), 0, 1)
        self.lvls = lowpass(lowpass(e, 0.08), 0.08)
        self.zs = lowpass(self.zcr, 0.2)

    def _s(self, arr, t, default=0.0):
        x = t * self.fe; i = int(math.floor(x)); f = x - i
        if i < 0 or i + 1 >= len(arr): return default
        return float(arr[i] * (1 - f) + arr[i + 1] * f)

    def level(self, t): return self._s(self.mouth, t)

    def body(self, t): return self._s(self.lvls, t)

    def bright(self, t): return self._s(self.zs, t, 0.5)

    def emph(self, t): return self._s(self.ems, t)

    def mw(self, t, name):
        w = 0.0; prev = 'happy'; pt = -9
        cur = 'happy'
        for (mt, mm) in sorted(self.moods):
            if mt <= t: prev, cur, pt = cur, mm, mt
        s = sm((t - pt) / 0.5)
        return (1 - s) * (prev == name) + s * (cur == name)

    def mood(self, t):
        m = 'happy'
        for (mt, mm) in self.moods:
            if mt <= t: m = mm
        return m

    def events(self):
        if self._ev is None:
            ev = []
            keys = sorted(self.poses)
            for i, (pt, nm) in enumerate(keys):
                end = keys[i + 1][0] if i + 1 < len(keys) else 1e9
                if nm != 'auto': ev.append((pt, nm)); continue
                k = 0; ev.append((pt, AUTO[0]))
                for s in self.switch[(self.switch > pt + 0.5) & (self.switch < end)]:
                    k += 1; ev.append((float(s), AUTO[k % len(AUTO)]))
            self._ev = sorted(ev)
        return self._ev

    def pose_at(self, t):
        prev = POSES['idle']; cur = prev; prev_t = -9; name = 'idle'
        for (pt, nm) in self.events():
            if pt <= t: prev, prev_t, cur, name = cur, pt, POSES[nm], nm
        s = (t - prev_t) / 0.8
        s = min(max(s, 0.0), 1.0); s = s * s * s * (s * (6 * s - 15) + 10)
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
        lvl = self.level(t); em = self.emph(t); mood = self.mood(t); bl = self.body(t)
        (lu, ll, ru, rl), nm = self.pose_at(t)
        wk = 0.0
        if walk is not None:
            wk = min(1.0, walk * 2, (2.4 - walk) * 2)
            wl = POSES['walk']; lu, ll, ru, rl = [lerp(a, b, sm(wk)) for a, b in zip((lu, ll, ru, rl), wl)]
        # smooth secondary motion: slow sways + speech energy + accents (all low-passed)
        talkamt = min(1.0, bl * 2.2)
        sway = math.sin(t * 2.1) * 0.6 + math.sin(t * 1.3 + 0.7) * 0.4
        sway2 = math.sin(t * 1.7 + 2.0) * 0.6 + math.sin(t * 0.9 + 1.1) * 0.4
        if nm != 'wave':
            ru += (7 * sway + 10 * em) * talkamt; rl += (9 * sway2 + 8 * em) * talkamt
            lu += (4 * sway2 + 5 * em) * talkamt * 0.6; ll += 5 * sway * talkamt * 0.6
        else:
            rl += 20 * math.sin(t * 7)
        ru += 2.0 * math.sin(t * 1.1); lu += 2.0 * math.sin(t * 0.95 + 1)          # idle breathing of arms
        if walk is not None:
            ph = walk * 2 * math.pi; lu += 12 * math.sin(ph) * wk; ru -= 12 * math.sin(ph) * wk
        bob = 2.5 * math.sin(t * 1.6) + bl * 4 + em * 4
        lean = 2.0 * math.sin(t * 0.7) + 4 * wk + em * 1.8
        hip = np.array([0.0, -232 + bob * 0.3])
        neck = hip + np.array([math.sin(lean * D2R) * 175, -175 + bob * 0.35])
        hp, cw, sp, sw_ = self.mw(t, 'happy'), self.mw(t, 'curious'), self.mw(t, 'surprised'), self.mw(t, 'serious')
        tilt = 3.5 * math.sin(t * 0.55 + 1) + 1.5 * math.sin(t * 0.31) + 4 * cw
        head = neck + np.array([math.sin(lean * D2R) * 20 + tilt * 0.9, -82 + em * 5 - abs(tilt) * 0.2])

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

        sw = 24 * math.sin(walk * 2 * math.pi) * wk if walk is not None else 0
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
        sl, sr = neck + [-52, 14], neck + [52, 14]
        hl, hr = hip + [-46, 6], hip + [46, 6]
        poly([sl, sr, hr, hl], SHIRT)
        poly([sl + [2, 2], neck + [-10, 18], hip + [-6, 4], hl + [2, -2]], VEST)
        poly([sr + [-2, 2], neck + [10, 18], hip + [6, 4], hr + [-2, -2]], VEST)
        ell(neck + [-30, 80], 9, 7, (98, 60, 34), 3)
        d.line([P(neck + [-30, 80]), P(neck + [-8, 92]), P(neck + [0, 100])], fill=(230, 190, 70), width=int(3 * S))
        for k in range(3):
            ell(neck + [0, 52 + k * 36], 4, 4, OUT, 0)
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

        def hand(el, hd, finger=False, thumb_side=1):
            fd = (hd - el) / (np.linalg.norm(hd - el) + 1e-6); nrm = np.array([-fd[1], fd[0]]) * thumb_side
            line(hd + nrm * 13 + fd * 2, hd + nrm * 20 + fd * 10, 9, SKIN, 4)
            if finger: line(hd, hd + fd * 28, 9, SKIN, 4)
            ell(hd + fd * 4, 18, 18, SKIN)

        el_l, hd_l, al_ = arm(-1, lu, ll)
        ang = -al_; c, s_ = math.cos(ang), math.sin(ang)
        R = np.array([[c, -s_], [s_, c]])
        poly([hd_l + R @ np.array(v) for v in ([-30, -40], [30, -40], [30, 34], [-30, 34])], BOOK, 4)
        poly([hd_l + R @ np.array(v) for v in ([22, -36], [30, -40], [30, 34], [22, 30])], (240, 232, 210), 3)
        g0, g1 = hd_l + R @ np.array([-18, -14]), hd_l + R @ np.array([12, -14])
        d.line([P(g0), P(g1)], fill=(230, 190, 70), width=int(4 * S))
        ell(hd_l, 17, 17, SKIN)
        el_r, hd_r, _ = arm(1, ru, rl)
        hand(el_r, hd_r, finger=nm in ('point', 'count'), thumb_side=-1)
        line(neck + [0, 10], neck + [0, -18], 26, SKIN)
        ell(head + [-62, 6], 13, 17, SKIN); ell(head + [62, 6], 13, 17, SKIN)
        ell(head, 62, 70, SKIN)
        ell(head + [-36, 22], 11, 7, (236, 150, 130), 0); ell(head + [36, 22], 11, 7, (236, 150, 130), 0)
        poly([head + [-60, -20], head + [-48, -34], head + [-44, 10], head + [-56, 18]], HAIR, 0)
        poly([head + [60, -20], head + [48, -34], head + [44, 10], head + [56, 18]], HAIR, 0)
        gl = 0.5 + 0.5 * math.sin(t * 0.9)
        look = lerp(2, 7, sm(gl * 1.6 - 0.3)) if dx == 0 else -6
        lookv = -1.5 * em
        bph = min(t % 3.7, (t + 1.3) % 7.9)
        blink = bph < 0.13
        half = 0.07 <= bph < 0.13
        eye_s = 1 + 0.15 * em + 0.2 * sp
        lid = 0.35 * sw_
        for ex in (-24, 24):
            cc = head + [ex + look, -8 + lookv]
            if blink and not half:
                d.line([P(cc + [-8, 1]), P(cc + [8, 1])], fill=OUT, width=int(4 * S))
            else:
                ell(cc, 9 * eye_s, 10 * eye_s, (255, 255, 255), 0)
                ell(cc + [look * 0.35, 1], 5.5 * eye_s, 7 * eye_s, (30, 24, 22), 0)
                ell(cc + [look * 0.35 - 2, -2], 2, 2, (255, 255, 255), 0)
                if lid > 0.02:
                    a_, b_ = P(cc + [-11, -12]), P(cc + [11, -12 + 22 * lid])
                    d.rectangle([a_[0], a_[1], b_[0], b_[1]], fill=SKIN)
            g = P(head + [ex + look * 0.6, -8]); r = 19 * S
            d.ellipse([g[0] - r, g[1] - r, g[0] + r, g[1] + r], outline=(30, 24, 22), width=int(5 * S))
        d.line([P(head + [-6 + look * 0.6, -10]), P(head + [6 + look * 0.6, -10])], fill=(30, 24, 22), width=int(4 * S))
        braise = 7 * em + 8 * sp + 3 * hp
        for side, ex in ((-1, -24), (1, 24)):
            extra = 6 * cw * (side == 1)
            frown = 5 * sw_
            by = -38 - braise - extra
            p_in, p_out = head + [ex - side * 13 + look, by + 3 + frown * 0.8], head + [ex + side * 13 + look, by - 1 - frown * 0.2]
            d.line([P(p_in), P(p_out)], fill=HAIR, width=int(7 * S))
        ell(head + [look * 0.8, 12], 10, 9, SKIN_D, 3)
        mo = min(1.0, lvl * 2.2) * (1 + 0.15 * em)
        br = self.bright(t)
        wide = 0.75 + 0.6 * br
        mc = head + [look * 0.7, 37]
        if mo > 0.06:
            mw, mh = (11 + 9 * wide) * (1 - 0.25 * (1 - br) * mo), 3 + 15 * mo
            top = mc[1] - mh * 0.35
            hap = 3 * hp
            pts = [np.array((mc[0] - mw * math.cos(math.pi * k / 24), top + mh * 1.25 * math.sin(math.pi * k / 24))) for k in range(25)]
            pts += [np.array((mc[0] + mw * 0.9, top - 2 - hap)), np.array((mc[0] - mw * 0.9, top - 2 - hap))]
            poly(pts, (100, 26, 34), 3)
            if mo > 0.25:
                poly([np.array((mc[0] - mw * 0.72, top - 1)), np.array((mc[0] + mw * 0.72, top - 1)), np.array((mc[0] + mw * 0.62, top + 4 + 2 * mo)), np.array((mc[0] - mw * 0.62, top + 4 + 2 * mo))], (250, 250, 245), 0)
            if mo > 0.4:
                ell(np.array((mc[0], top + mh * 0.95)), mw * 0.5, 3 + 3 * mo, (222, 96, 100), 0)
        else:
            curve = 7 * hp + 2 * cw - 1 * sw_
            d.line([P(mc + [-15, -4]), P(mc + [0, -4 + curve]), P(mc + [15, -4])], fill=(100, 26, 34), width=int(5 * S), joint='curve')
        mx = head + [look * 0.7, 24]
        ml = -3 * mo
        poly([mx + [-4, -4 + ml], mx + [-30, ml], mx + [-42, 13 + ml * 0.5], mx + [-22, 8 + ml], mx + [0, 4 + ml]], BEARD, 3)
        poly([mx + [4, -4 + ml], mx + [30, ml], mx + [42, 13 + ml * 0.5], mx + [22, 8 + ml], mx + [0, 4 + ml]], BEARD, 3)
        gy = 56 + 9 * mo
        poly([head + [-14 + look * 0.6, gy], head + [14 + look * 0.6, gy], head + [6 + look * 0.6, gy + 26], head + [-6 + look * 0.6, gy + 26]], BEARD, 3)
        hc = head + [0, -64 - braise * 0.35]
        htilt = -3 + 2 * math.sin(t * 1.1) - tilt * 0.6
        cx, cy = P(hc + [0, 8])
        brim = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(brim)
        bd.ellipse([cx - 150 * S, cy - 30 * S, cx + 150 * S, cy + 30 * S], fill=HAT, outline=OUT, width=int(5 * S))
        bd.ellipse([cx - 138 * S, cy - 24 * S, cx + 138 * S, cy + 24 * S], outline=HAT_RIM, width=int(5 * S))
        for k in range(14):
            a = k / 14 * 2 * math.pi
            px, py = cx + math.cos(a) * 126 * S, cy + math.sin(a) * 20 * S
            bd.ellipse([px - 4 * S, py - 4 * S, px + 4 * S, py + 4 * S], fill=SERAPE[k % 5])
        brim = brim.rotate(htilt, center=(cx, cy), resample=Image.BICUBIC)
        im.alpha_composite(brim)
        d = ImageDraw.Draw(im)
        crown = [hc + [-58, 4], hc + [-50, -50], hc + [-30, -78], hc + [30, -78], hc + [50, -50], hc + [58, 4]]
        poly(crown, HAT)
        poly([hc + [-56, -6], hc + [56, -6], hc + [54, -24], hc + [-54, -24]], (40, 140, 80), 3)
        d.line([P(hc + [-55, -15]), P(hc + [55, -15])], fill=(200, 40, 50), width=int(5 * S))
        d.line([P(hc + [-28, -72]), P(hc + [0, -40]), P(hc + [28, -72])], fill=HAT_D, width=int(4 * S))
        a = np.asarray(im.resize((W0, H0), Image.LANCZOS)).astype(np.float32)
        rgb, al = a[..., :3][..., ::-1].copy(), a[..., 3] / 255
        halo = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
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


def features(wav, fps=100):
    """rows: loudness envelope (0..1), brightness (zero-crossing based, 0..1)"""
    import soundfile as sf
    a, sr = sf.read(wav)
    if a.ndim > 1: a = a.mean(1)
    hop = sr // fps; n = len(a) // hop
    fr = a[:n * hop].reshape(n, hop)
    e = np.sqrt((fr ** 2).mean(1)); e = e / (np.percentile(e, 98) + 1e-9)
    e = np.clip(np.convolve(e, np.ones(4) / 4, 'same'), 0, 1)
    z = (np.abs(np.diff(np.sign(fr), axis=1)) > 0).mean(1)
    z = np.convolve(z, np.ones(5) / 5, 'same')
    lo, hi = np.percentile(z[e > 0.2], [10, 90]) if (e > 0.2).any() else (0, 1)
    z = np.clip((z - lo) / (hi - lo + 1e-9), 0, 1)
    return np.stack([e, z]).astype(np.float32)


def envelope(wav, fps=100):
    return features(wav, fps)[0]
