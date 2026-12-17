"""voz + efectos + musica -> run/audio.m4a (-14 LUFS)"""
import json, wave, subprocess, numpy as np
P = '/home/claude/mont/'; SR = 44100
PL = json.load(open(P + 'data/plan.json'))
w = wave.open(P + 'out/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
n = int((PL['dur'] + 0.5) * SR); v = np.pad(v, (0, max(0, n - len(v))))[:n]
fx = np.zeros(n, np.float32); rng = np.random.default_rng(1)
def put(t, a, g=1.):
    i = int(t * SR); a = a[:max(0, n - i)]; fx[i:i + len(a)] += a * g
def lp(x, k):   # paso bajo de un polo
    y = np.zeros_like(x); s = 0.
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def whoosh(d=0.9, up=True):
    m = int(d * SR); t = np.arange(m) / SR; no = rng.normal(0, 1, m).astype(np.float32)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    a = lp(no, 0.06) * 3.0; b = no - lp(no, 0.25)   # grave + brillo
    sweep = (t / d) if up else 1 - t / d
    return ((a * (1 - sweep) + b * 0.35 * sweep) * env).astype(np.float32)
def rumble(d=1.4):
    m = int(d * SR); t = np.arange(m) / SR
    env = np.minimum(1, t / 0.08) * np.exp(-t * 2.2)
    f = 48 + 30 * t
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * lp(rng.normal(0, 1, m).astype(np.float32), 0.03) * 4
    return (s * env).astype(np.float32)
def pop(f=520, d=0.12):
    m = int(d * SR); t = np.arange(m) / SR
    return (np.sin(2 * np.pi * (f + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 30)).astype(np.float32)
def ding(f=1320, d=0.5):
    m = int(d * SR); t = np.arange(m) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 7)).astype(np.float32)
for r in PL['rises']:
    put(r['t0'] - 0.05, whoosh(1.0), 0.32); put(r['t0'], rumble(1.6), 0.30)
    put(r['t0'] + r['dur'], ding(), 0.12)
wv = PL['wave']; put(wv['t0'], whoosh(1.6), 0.4); put(wv['t2'], whoosh(1.2, False), 0.3)
for b in PL['bubbles']: put(b['t0'], pop(), 0.22)
for p in PL['pins']: put(p['t0'], pop(700), 0.18)
for k in PL['cam'][1:]: pass
S = PL['specials'][0]
for key in ('t_ch', 't_ev'): put(S[key], whoosh(0.7), 0.2); put(S[key] + 0.8, ding(1046), 0.12)
put(S['t_ban'], pop(440, 0.2), 0.3); put(S['t_ban'], ding(1568, 0.8), 0.14)
# musica de fondo con ducking
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-stream_loop', '-1', '-i', '/home/claude/claude-render/qtpy/assets/music_bed.m4a', '-t', str(n / SR), '-ac', '1', '-ar', str(SR), '-f', 'f32le', P + 'out/mus.raw'], check=True)
mu = np.fromfile(P + 'out/mus.raw', np.float32)[:n]; mu = np.pad(mu, (0, n - len(mu)))
envv = np.abs(v); k = int(0.25 * SR); envv = np.convolve(envv, np.ones(k) / k, 'same')
duck = 1 - 0.55 * np.clip(envv / 0.04, 0, 1)
mu *= 10 ** (-19 / 20) * duck
fade = np.ones(n); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); fade[:int(0.5 * SR)] = np.linspace(0, 1, int(0.5 * SR))
mix = (v + fx * 0.9 + mu) * fade
mix.astype(np.float32).tofile(P + 'out/mix.raw')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', P + 'out/mix.raw', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '256k', P + 'run/audio.m4a'], check=True)
print('ok', n / SR)
