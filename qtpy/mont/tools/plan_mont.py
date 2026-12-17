"""voces -> linea de tiempo (data/plan.json) + pista de voz (out/voice.wav)
sin audio todavia: tiempos estimados (pa probar fotogramas)"""
import json, os, subprocess, re, wave
import numpy as np
P = '/home/claude/mont/'
VD = '/home/claude/claude-render/geodoc/public/voices/mont1/'
SR = 44100; ATEMPO = 1.18
S = json.load(open(P + 'data/script.json'))['lines']
os.makedirs(P + 'out/v', exist_ok=True)
def load(i, narr):
    src = VD + i + '.mp3'
    if not os.path.exists(src): return None
    o = P + f'out/v/{i}.wav'
    af = f'atempo={ATEMPO},' if narr else ''
    af += 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', str(SR), '-ac', '1', o], check=True)
    w = wave.open(o); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a
_WM = None
def words_of(a, text):
    """tiempos por palabra con whisper; si no hay audio, reparto por letras"""
    global _WM
    if a is None:
        ws = text.split(); dur = len(text) / 15.5; tot = sum(len(w) + 1 for w in ws); t = 0; out = []
        for w in ws: d = dur * (len(w) + 1) / tot; out.append({'w': w, 't0': t, 't1': t + d}); t += d
        return out, dur
    from faster_whisper import WhisperModel
    if _WM is None: _WM = WhisperModel('/home/claude/models/whisper-small-ct2', compute_type='int8')
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = _WM.transcribe(a16, language='es', word_timestamps=True, initial_prompt=text)
    wh = [{'w': w.word.strip(), 't0': w.start, 't1': w.end} for s in segs for w in s.words]
    # las palabras del guion (bien escritas) con los tiempos de whisper, alineadas por orden
    ws = text.split(); dur = len(a) / SR
    if not wh: return words_of(None, text)[0], dur
    out = []
    for k, w in enumerate(ws):
        j = min(len(wh) - 1, int(round(k * (len(wh) - 1) / max(1, len(ws) - 1))))
        out.append({'w': w, 't0': wh[j]['t0'], 't1': wh[j]['t1']})
    for k in range(1, len(out)): out[k]['t0'] = max(out[k]['t0'], out[k - 1]['t0'] + 0.05)
    for k in range(len(out) - 1): out[k]['t1'] = min(max(out[k]['t1'], out[k]['t0'] + 0.08), out[k + 1]['t0'])
    return out, dur
GAP = {'narr': 0.32, 'cameo': 0.22}
t = 0.6; L = {}; track = []
for ln in S:
    narr = ln['who'] == 'narr'
    a = load(ln['id'], narr)
    ws, dur = words_of(a, ln['text'])
    pre = 0.18 if not narr else 0.0
    t += pre
    L[ln['id']] = {'t0': t, 't1': t + dur, 'words': [{'w': w['w'], 't0': t + w['t0'], 't1': t + w['t1']} for w in ws], 'who': ln['who'], 'text': ln['text']}
    if a is not None: track.append((t, a))
    t += dur + (GAP['narr'] if narr else GAP['cameo'])
    if ln['id'] in ('n2', 'n7'): t += 0.35
DUR = t + 1.4
def wt(i, pat, k=0):
    """tiempo de la k-esima palabra que empieza por pat en la linea i"""
    n = 0
    for w in L[i]['words']:
        if re.sub(r'[^\wáéíóúñ]', '', w['w'].lower()).startswith(pat):
            if n == k: return w['t0']
            n += 1
    return L[i]['t0']
def wt1(i, pat):
    for w in L[i]['words']:
        if re.sub(r'[^\wáéíóúñ]', '', w['w'].lower()).startswith(pat): return w['t1']
    return L[i]['t1']
# ---------------------------------------------------------------- subtitulos (solo narrador, trozos de 2-3 palabras)
subs = []
for i, l in L.items():
    if l['who'] != 'narr': continue
    cur = []
    for w in l['words']:
        cur.append(w)
        txt = ' '.join(x['w'] for x in cur)
        end = w['w'][-1] in '.,:?!' or len(cur) >= 3 or len(txt) > 17
        if end: subs.append(cur); cur = []
    if cur: subs.append(cur)
SUBS = []
for k, c in enumerate(subs):
    t0 = c[0]['t0']; t1 = c[-1]['t1'] + 0.12
    if k + 1 < len(subs): t1 = min(max(t1, c[-1]['t1']), subs[k + 1][0]['t0']) if subs[k + 1][0]['t0'] - c[-1]['t1'] < 0.6 else c[-1]['t1'] + 0.25
    SUBS.append({'t0': t0, 't1': t1, 'words': [{'w': w['w'].upper(), 't0': w['t0'], 't1': w['t1']} for w in c]})
# ---------------------------------------------------------------- picos y subidas
PK = {'ARG': (-70.011, -32.653, 'Aconcagua'), 'CHL': (-68.541, -27.109, 'Ojos del Salado'), 'PER': (-77.604, -9.121, 'Huascarán'),
      'BOL': (-68.883, -18.108, 'Sajama'), 'ECU': (-78.817, -1.469, 'Chimborazo')}
M = {'ARG': 6961, 'CHL': 6893, 'PER': 6768, 'BOL': 6542, 'ECU': 6263}
def rise(iso, line, extra):
    t0 = wt(line, 'seis'); t_end = None
    for w in L[line]['words']:
        if w['t0'] < t0: continue
        if w['w'].lower().startswith('metros') or w['w'][-1] in ',.:': t_end = w['t1']; break
    dur = max(1.3, (t_end or t0 + 1.8) - t0)
    r = {'iso': iso, 't0': t0, 'dur': dur, 'm': M[iso], 'peak': PK[iso][:2], 'name': PK[iso][2]}
    r.update(extra); return r
I = L
rises = [
 rise('ARG', 'n3', {'ldx': 40, 't_lab1': I['k_chl']['t0'] - 0.2}),
 rise('CHL', 'n4', {'ldx': -230, 'ldy': -10, 't_lab1': I['n5']['t0'] - 0.3, 'moods': [[I['k_chl']['t0'], I['k_chl']['t1'] + 0.3, 'proud']]}),
 rise('PER', 'n5', {'face': (-75.2, -11.5), 'ldx': 60, 't_lab1': I['n7']['t0'] - 0.3}),
 rise('BOL', 'n6', {'ldx': 120, 'ldy': 0, 't_lab1': wt('n6', 'paz') - 0.3}),
 rise('ECU', 'n7', {'face': (-77.9, -2.9), 'fs': 1.35, 'ldx': -40, 't_lab1': I['n8']['t0'] - 0.2}),
]
rises[0]['moods'] = [[I['k_arg']['t0'], I['k_arg']['t1'] + 0.3, 'proud'], [I['k_chl']['t0'], I['k_chl']['t1'] + 0.3, 'angry']]
rises[4]['moods'] = [[I['k_ecu']['t0'], I['k_ecu']['t1'] + 0.5, 'proud']]
bubbles = [
 {'iso': 'ARG', 'text': I['k_arg']['text'], 't0': I['k_arg']['t0'], 't1': I['k_arg']['t1'] + 0.45, 'side': 'up', 'dx': 120},
 {'iso': 'CHL', 'text': I['k_chl']['text'], 't0': I['k_chl']['t0'], 't1': I['k_chl']['t1'] + 0.45, 'side': 'up', 'dx': -320},
 {'iso': 'PER', 'text': I['k_per']['text'], 't0': I['k_per']['t0'], 't1': I['k_per']['t1'] + 0.45, 'side': 'down', 'dx': 320},
 {'iso': 'ECU', 'text': I['k_ecu']['text'], 't0': I['k_ecu']['t0'], 't1': I['k_ecu']['t1'] + 0.6, 'side': 'down', 'dx': -160},
]
pins = [{'iso': 'BOL', 'll': (-68.15, -16.50), 'label': 'LA PAZ · 3.640 m', 't0': wt(I and 'n6', 'paz'), 't1': I['n6']['t1'] + 0.6}]
# ---------------------------------------------------------------- camara
def K(t, lon, lat, R, oy=0, ease='smt'): return {'t': round(t, 3), 'lon': lon, 'lat': lat, 'R': R, 'oy': oy, 'ease': ease}
HKR = 0.24 / 6961
def F(t, lon, lat, R, m, ty=520, ease='smt'):
    """camara que deja la cima levantada (pais de altura m) a la altura ty de la pantalla"""
    return K(t, lon, lat, R, ty - 540 + HKR * m * R, ease)
c = []
c.append(K(0, -35, 8, 330, 190))
c.append(K(I['n1']['t1'] + 0.2, -58, -6, 360, 190, 'sm'))
c.append(K(I['n2']['t0'] + 1.2, -60, -8, 370, 180))
c.append(K(I['n2']['t1'] - 0.6, -62, -24, 980, 140))
c.append(F(I['n3']['t0'] + 0.3, -66, -30, 1500, 6961, 560))
c.append(F(I['n4']['t0'] - 0.1, -66, -30, 1550, 6961, 560))
c.append(F(I['n4']['t0'] + 0.9, -67, -26, 1500, 6900, 520))
c.append(F(I['k_chl']['t1'] + 0.2, -67, -26, 1520, 6900, 520))
c.append(F(I['n5']['t0'] + 0.8, -74, -10, 1500, 6768, 520))
c.append(F(I['k_per']['t1'] + 0.1, -74, -11, 1520, 6768, 520))
c.append(F(I['n6']['t0'] + 0.8, -66, -16, 1500, 6542, 520))
c.append(F(I['n6']['t1'], -66, -16, 1540, 6542, 520))
c.append(F(I['n7']['t0'] + 0.9, -78.3, -1.6, 2300, 6263, 470))
c.append(F(I['n7']['t1'] - 0.2, -78.3, -1.6, 2420, 6263, 470))
c.append(K(I['n8']['t0'] + 1.4, 8, 8, 400, 40))
c.append(K(DUR, 14, 8, 420, 40))
spec = [{'kind': 'equator', 't0': I['n8']['t0'] + 1.0, 't1': DUR + 1, 't_eq': wt('n8', 'ecuador'), 't_c': wt('n8', 'centro'),
         't_ch': wt('n8', 'chimborazo'), 't_ev': wt('n8', 'everest'), 't_ban': wt('n8', 'kilómetros') - 0.6,
         'ch': PK['ECU'][:2], 'ev': (86.925, 27.988)}]
plan = {'dur': round(DUR, 3), 'lines': L, 'subs': SUBS, 'rises': rises, 'bubbles': bubbles, 'pins': pins, 'cam': c, 'specials': spec,
        'title': {'t0': 0.15, 't1': I['n2']['t0'] + 0.4},
        'wave': {'t0': 0.5, 'spread': 2.2, 't2': I['n2']['t0'] + 1.4, 't3': I['n2']['t0'] + 2.8}}
json.dump(plan, open(P + 'data/plan.json', 'w'), ensure_ascii=False, indent=0)
# pista de voz
if track:
    n = int(DUR * SR) + SR; v = np.zeros(n, np.float32)
    for t0, a in track:
        i0 = int(t0 * SR); v[i0:i0 + len(a)] += a[:n - i0]
    w = wave.open(P + 'out/voice.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('duracion', round(DUR, 2), 's |', len(SUBS), 'subtitulos |', 'audio' if track else 'SIN AUDIO (estimado)')
for i, l in L.items(): print(f"{i:6s} {l['t0']:6.2f}-{l['t1']:6.2f}")
