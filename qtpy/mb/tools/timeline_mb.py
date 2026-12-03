"""Une las voces con pausas y saca tiempos por palabra (Whisper): out/timeline.json + out/voice.wav."""
import json, subprocess, numpy as np, wave
from faster_whisper import WhisperModel
SR = 48000
V = '/home/claude/mb/voice/'
S = json.load(open('/home/claude/mb/data/script.json'))
CO = {c['iso']: c for c in json.load(open('/home/claude/mb/data/countries.json'))}
ORDER = S['order']
def region(i):
    return CO[i[2:]]['region'] if i.startswith('n_') else None
def load(i):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V + i + '.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).copy()
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); thr = 10 ** (-45 / 20)
    idx = np.where(env > thr)[0]
    s, e = max(0, idx[0] - int(0.03 * SR)), min(len(a), idx[-1] + int(0.06 * SR))
    return a[s:e]
def gap(prev, i, k):
    if i.startswith('h'): return 0.75 if prev == 'h4' else 0.28
    if prev == 'h4': return 0.75
    if i.startswith('c_'): return 0.16 if not i.startswith('c_sp') else 0.3
    if i == 'e1': return 1.0
    if i.startswith('e'): return 0.35
    if i.startswith('g_'): return 0.9
    if i.startswith('sp'):
        return 0.4 if (prev.startswith('sp') or prev.startswith('c_sp')) else 0.85
    if i.startswith('n_'):
        if prev.startswith(('sp', 'c_sp', 'g_')): return 0.8
        pr = [x for x in ORDER[:k] if x.startswith('n_')]
        if pr and region(pr[-1]) != region(i): return 1.15
        return 0.45
    return 0.4
m = WhisperModel('/home/claude/models/whisper-small-ct2', device='cpu', compute_type='int8')
lines, chunks, t = [], [], 0.0
for k, i in enumerate(ORDER):
    a = load(i)
    if k:
        g = gap(ORDER[k - 1], i, k); chunks.append(np.zeros(int(g * SR), np.float32)); t += g
    a16 = np.interp(np.arange(0, len(a), 3), np.arange(len(a)), a).astype(np.float32)
    segs, _ = m.transcribe(a16, language='es', word_timestamps=True)
    words = [{'w': w.word.strip(), 's': round(t + w.start, 3), 'e': round(t + w.end, 3)} for s in segs for w in s.words]
    lines.append({'id': i, 't0': round(t, 3), 't1': round(t + len(a) / SR, 3), 'words': words})
    chunks.append(a); t += len(a) / SR
    print(i, round(lines[-1]['t0'], 2), round(lines[-1]['t1'], 2), '|', ' '.join(w['w'] for w in words), flush=True)
y = np.concatenate(chunks + [np.zeros(int(0.8 * SR), np.float32)])
pk = np.abs(y).max(); y = y / pk * 0.89
with wave.open('/home/claude/mb/out/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
json.dump({'dur': round(len(y) / SR, 3), 'lines': lines}, open('/home/claude/mb/out/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('dur', len(y) / SR)
