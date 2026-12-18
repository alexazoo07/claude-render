#!/usr/bin/env python3
# monta el timeline: duraciones de voz, palabras con tiempo (whisper), envolvente para q las bolas "hablen"
# uso: python3 tools/hosp/build.py <carpeta_voces> [carpeta_whisper]
import json, os, re, sys, subprocess, difflib, shutil
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import script as S

FPS = 60
VD = sys.argv[1]; WD = sys.argv[2] if len(sys.argv) > 2 else None
OUT = 'public/hosp/vo'; os.makedirs(OUT, exist_ok=True)

def pcm(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.int16).astype(np.float32) / 32768

norm = lambda w: re.sub(r'[^a-z0-9ñáéíóúü]', '', w.lower())
clean = lambda t: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]\s*', '', t)).strip()

lines = []; t = 0.6; prev_sc = None; st = {}
for i, (who, txt, ch) in enumerate(S.L):
    lid = f'{i:03d}_{who}'
    src = os.path.join(VD, lid + '.mp3')
    a = pcm(src); sr = 16000
    env = np.sqrt(np.convolve(a ** 2, np.ones(400) / 400, 'same'))
    on = np.where(env > 0.02)[0]
    s0 = on[0] / sr if len(on) else 0; s1 = on[-1] / sr if len(on) else len(a) / sr
    s0 = max(0, s0 - 0.05)
    # cambios de estado
    for k, v in ch.items():
        if v is None: st.pop(k, None)
        else: st[k] = v
    sc = st.get('sc', 'room')
    if prev_sc is not None and sc != prev_sc: t += 0.3
    if who == 'n' and re.match(r'^(Las|Te ha)', clean(txt)): t += 0.15
    start = t - s0  # el audio arranca un pelin antes para q la voz caiga en t
    words = clean(txt).split(' ')
    # tiempos de palabras
    wt = None
    if WD and os.path.exists(os.path.join(WD, lid + '.json')):
        ww = [w for seg in json.load(open(os.path.join(WD, lid + '.json'))) for w in seg.get('words', [])]
        if ww:
            A = [norm(w) for w in words]; B = [norm(w['w']) for w in ww]
            sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
            wt = [None] * len(words)
            for blk in sm.get_matching_blocks():
                for j in range(blk.size): wt[blk.a + j] = ww[blk.b + j]['s']
            # rellenar huecos interpolando
            known = [(j, x) for j, x in enumerate(wt) if x is not None]
            if not known: wt = None
            else:
                for j in range(len(wt)):
                    if wt[j] is None:
                        lo = max([k for k in known if k[0] < j], default=(-1, s0), key=lambda k: k[0])
                        hi = min([k for k in known if k[0] > j], default=(len(words), s1), key=lambda k: k[0])
                        wt[j] = lo[1] + (hi[1] - lo[1]) * (j - lo[0]) / max(1, hi[0] - lo[0])
                for j in range(1, len(wt)): wt[j] = max(wt[j], wt[j - 1])
    if wt is None:
        cs = np.cumsum([0] + [len(w) + 1 for w in words]); tot = cs[-1]
        wt = [s0 + (s1 - s0) * cs[j] / tot for j in range(len(words))]
    amp = [float(min(1, env[int(x * sr):int((x + 3 / FPS) * sr)].mean() / 0.09)) if int(x * sr) < len(env) else 0 for x in np.arange(0, len(a) / sr, 3 / FPS)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-b:a', '112k', os.path.join(OUT, lid + '.mp3')], check=True)
    lines.append({'id': lid, 'who': who, 'a': round(start * FPS), 's': round(t * FPS), 'e': round((start + s1) * FPS),
                  'w': [[w, round((start + x) * FPS)] for w, x in zip(words, wt)], 'amp': [round(x, 2) for x in amp], 'st': dict(st)})
    t = start + s1 + 0.22
    prev_sc = sc
dur = round((t + 3.5) * FPS)
json.dump({'fps': FPS, 'dur': dur, 'L': lines, 'names': S.NAMES, 'card': S.CARD, 'acc': S.ACC}, open('src/hosp/tl.json', 'w'), ensure_ascii=False)
print('lineas', len(lines), 'duracion', round(dur / FPS, 1), 's')
