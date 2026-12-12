"""voz colocada segun el plan + musica suave con ducking + efectos -> out/audio.wav"""
import json, subprocess, wave, numpy as np
P = '/home/claude/peru/'; SR = 48000
SFX = '/home/claude/claude-render/public/sfx2/'; MUS = '/home/claude/claude-render/public/music/lib/'
PL = json.load(open(P + 'data/plan.json')); N = int((PL['dur'] + 0.5) * SR)
def ld(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
rms = lambda a: float(np.sqrt(np.mean(a[np.abs(a) > 1e-4] ** 2))) if np.any(np.abs(a) > 1e-4) else 1e-3
v = np.zeros(N, np.float32)
for c in PL['voice']:
    a = ld(P + f"voice/{c['id']}.wav")
    if not c['id'].startswith('k_'): a = a / rms(a) * 0.11
    else: a = a / rms(a) * 0.10
    i = int(c['t0'] * SR); a = a[:N - i]; v[i:i + len(a)] += a
# musica: cambia en la ronda 4 y en la final, con fundidos
R = PL['rounds']
segs = [(0, R[3]['t0'] - 1, 'carefree.mp3'), (R[3]['t0'] - 1, R[-1]['t0'] - 1, 'life_of_riley.mp3'), (R[-1]['t0'] - 1, PL['dur'] + 0.5, 'local_forecast.mp3')]
m = np.zeros(N, np.float32)
for a, b, f in segs:
    x = ld(MUS + f); x = x / rms(x)
    ia, ib = int(a * SR), min(N, int(b * SR) + int(1.5 * SR)); L = ib - ia
    while len(x) < L: x = np.concatenate([x, x])
    x = x[:L].copy(); fi = int(1.5 * SR)
    x[:fi] *= np.linspace(0, 1, fi); x[-fi:] *= np.linspace(1, 0, fi)
    m[ia:ib] += x
m *= 0.11 * 10 ** (-19 / 20)
env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); act = np.clip(env / (env.max() * 0.06), 0, 1)
act = np.convolve(act, np.ones(9600) / 9600, 'same'); m *= 1 - 0.4 * act
# efectos
s = np.zeros(N, np.float32); cache = {}
def fx(name, t, g=1.0):
    if name not in cache: x = ld(SFX + name); cache[name] = x / max(1e-3, np.abs(x).max())
    x = cache[name] * g * 0.09; i = int(t * SR)
    if 0 <= i < N: x = x[:N - i]; s[i:i + len(x)] += x
rng = np.random.default_rng(3)
I = PL['intro']; fx('whoosh_4.wav', I['t_zoom'], 0.6); fx('pop_2.wav', I['t_green'], 0.8); fx('pop_3.wav', I['t_info'], 0.7); fx('up.wav', I['t_ask'], 0.6); fx('pop_1.wav', I['t_rule'], 0.6)
for r in R:
    fx('whoosh_2.wav', r['t0'], 0.6); fx('bong.wav', r['t0'] + 0.15, 0.6)
    fin = r['tag'] == 'RONDA FINAL'
    for it in r['items']:
        fx('whoosh_3.wav' if not fin else 'pop_1.wav', it['t_in'], 0.45 if not fin else 0.35)
        if it['kind'] == 'fit':
            n = min(14, max(2, (it['k1'] - it['k0']) // 6))
            for k in range(n): fx(f'pop_{1 + k % 4}.wav', it['t_fly0'] + 0.45 + (it['t_fly1'] - it['t_fly0'] - 0.3) * k / n, 0.16 + rng.uniform(0, 0.08))
            fx('select.wav' if fin else 'confirm.wav', it['t_fly1'] - 0.2, 0.35 if fin else 0.5)
        else:
            fx('error.wav', it['t_card'], 0.9); fx('slap.wav', it['t_card'], 0.5); fx('whoosh_1.wav', it['t_no1'] - 0.3, 0.4)
    fx('whoosh_4.wav', r['t_reset'], 0.35)
for b in PL['badges']: fx('pop_4.wav', b['t0'], 0.6)
for b in PL['bubbles']: fx('pop_2.wav', b['t0'], 0.45)
if 'cta' in PL: fx('whoosh_2.wav', PL['cta']['t0'], 0.5); fx('click.wav', PL['cta']['t_click'], 1.0); fx('glass.wav', PL['cta']['t_click'] + 0.05, 0.5)
F = PL['final']
fx('drumroll.wav', F['t_answer'] - 1.4, 0.5); fx('confirm.wav', F['t_answer'] + 0.1, 0.7); fx('crowd_ohh.wav', F['t_answer'] + 0.2, 0.25)
for k in range(len(F['bars'])): fx('pop_3.wav', F['t_bars'] + 0.4 + k * 0.35, 0.4)
for row in F['list']: fx('pop_1.wav', row['t'], 0.45)
fx('up.wav', F['t_outro'], 0.6)
y = v + m + s
y = y / np.abs(y).max() * 0.95
with wave.open(P + 'out/audio_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P + 'out/audio_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', P + 'out/audio.wav'])
print('ok', round(N / SR, 1))
