# mixer for the ban video: python3 tools/mix198.py out/cues_198.json out/a198.wav [maxSeconds]
# voices (public/voliga/<id>.wav) on top, sfx, music very low with ducking under voices
import os, json, sys, numpy as np, scipy.io.wavfile as wf, scipy.signal as ss
C = json.load(open(sys.argv[1])); out = sys.argv[2]
FPS = 60; SR = 48000
total = C['total'] / FPS
if len(sys.argv) > 3: total = min(total, float(sys.argv[3]))
N = int(total * SR)
cache = {}
def load(p):
    if p in cache: return cache[p]
    sr, x = wf.read(p)
    x = x.astype(np.float32) / (32768.0 if x.dtype == np.int16 else 1.0)
    if x.ndim == 1: x = np.stack([x, x], 1)
    if sr != SR: x = ss.resample_poly(x, SR, sr, axis=0).astype(np.float32)
    cache[p] = x; return x
def path(name):
    if name.startswith('LG:'): return f'public/sfxliga/{name[3:]}.wav'
    if name.startswith('sfx2/') or name.startswith('sfx3/'): return f'public/{name}.wav'
    return f'public/sfx/{name}.wav'
def mpath(name):
    import os
    return f'public/music/{name}.wav' if os.path.exists(f'public/music/{name}.wav') else f'public/music2/{name}.wav'
def looped(x, n, xf=2.0):
    k = int(xf * SR); o = np.zeros((n, 2), np.float32); pos = 0; fin = np.linspace(0, 1, k)[:, None]
    while pos < n:
        seg = x.copy()
        if pos > 0: seg[:k] *= fin
        seg[-k:] *= (1 - fin)
        m = min(len(seg), n - pos); o[pos:pos + m] += seg[:m]; pos += len(seg) - k
    return o
music = np.zeros((N, 2), np.float32)
mus = C['music']
for j, (f0, name) in enumerate(mus):
    a = f0 / FPS; b = (mus[j + 1][0] / FPS) if j + 1 < len(mus) else total
    if a >= total: break
    if name == 'NONE': continue
    b = min(b + 1.5, total)  # overlap for crossfade
    x = load(mpath(name)); x = x / (np.abs(x).max() + 1e-6)
    n = int((b - a) * SR); lp = looped(x, n)
    e = np.ones(n, np.float32); k1 = int(min(1.5, (b - a) / 3) * SR)
    e[:k1] = np.linspace(0, 1, k1); e[-k1:] = np.linspace(1, 0, k1)
    i = int(a * SR); m = min(n, N - i); music[i:i + m] += lp[:m] * e[:m, None]
voice = np.zeros((N, 2), np.float32); sfx = np.zeros((N, 2), np.float32)
for f, name, vol in C['sfx']:
    t = f / FPS
    if t >= total or t < 0: continue
    i = int(t * SR)
    if name.startswith('VO:'):
        x = load(f"public/{os.environ.get('VODIR','voliga')}/{name[3:]}.wav"); x = x / (np.abs(x).max() + 1e-6) * 0.9
        m = min(len(x), N - i); voice[i:i + m] += x[:m]
    else:
        x = load(path(name)); m = min(len(x), N - i); sfx[i:i + m] += x[:m] * vol
# ducking envelope from voice activity
env = np.abs(voice[:, 0]); win = int(0.25 * SR)
act = np.convolve(env > 0.02, np.ones(win) / win, mode='same')
duck = 1 - 0.55 * np.clip(act * 3, 0, 1)
mix = music * 0.16 * duck[:, None] + sfx * 0.8 + voice * 1.0
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix *= 0.95 / (np.abs(mix).max() + 1e-6)
wf.write(out, SR, (mix * 32767).astype(np.int16)); print('ok', out, round(total, 1))
