"""elige la mejor toma de cada frase (parecido con el guion + idioma), recorta silencios -> voice/<id>.wav
y saca tiempos por palabra -> out/words.json"""
import json, sys, glob, os, re, subprocess, difflib, unicodedata, wave
import numpy as np
from faster_whisper import WhisperModel
P = '/home/claude/peru/'; SRC = sys.argv[1]; SR = 48000
S = json.load(open(P + 'data/script.json'))['lines']
m = WhisperModel('/home/claude/models/whisper-small-ct2', device='cpu', compute_type='int8')
os.makedirs(P + 'voice', exist_ok=True)
def load(p, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', ' ', s).split()
def trim(a):
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); idx = np.where(env > 10 ** (-42 / 20))[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.03 * SR)): min(len(a), idx[-1] + int(0.08 * SR))]
words = json.load(open(P + 'out/words.json')) if os.path.exists(P + 'out/words.json') else {}
rep = {}
import sys as _s; _s.path.insert(0, P + 'tools'); from voz_stats import stats as _st
for lid, L in S.items():
    takes = sorted(glob.glob(f'{SRC}/{lid}__*.mp3'))
    if not takes: continue   # cameos: se quedan como estaban
    best = None
    for p in takes:
        a = load(p, 16000)
        lang = L.get('lang', 'es')
        segs, info = m.transcribe(a, language=lang if lang in ('es', 'pt', 'fr') else None, beam_size=1)
        txt = ' '.join(s.text for s in segs)
        sim = difflib.SequenceMatcher(None, norm(L.get('tts', L['text'])), norm(txt)).ratio()
        d = len(a) / 16000
        sc = sim - 0.02 * max(0, d - (0.4 + len(L.get('tts', L['text'])) * 0.075))   # castiga tomas lentas
        try: sc += 0.015 * min(6, (_st(a.astype('float64')) or {'sd_st': 0})['sd_st'])   # premia la entonacion
        except Exception: pass
        if best is None or sc > best[0]: best = (sc, p, txt, sim)
    if L.get('who', 'narr') == 'narr':   # el faraon va acelerado x1,18 (como en la skill)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', best[1], '-af', 'atempo=1.18', '/tmp/_fast.wav'])
        a = trim(load('/tmp/_fast.wav', SR))
    else: a = trim(load(best[1], SR))
    with wave.open(P + f'voice/{lid}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
    a16 = load(P + f'voice/{lid}.wav', 16000)
    segs, _ = m.transcribe(a16, language=L.get('lang', 'es') if L.get('lang', 'es') in ('es', 'pt', 'fr') else 'es', word_timestamps=True)
    words[lid] = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
    rep[lid] = {'take': os.path.basename(best[1]), 'sim': round(best[3], 2), 'heard': best[2]}
    print(lid, rep[lid]['take'], rep[lid]['sim'], '<<<' if best[3] < 0.8 else '', '|', best[2], flush=True)
json.dump(words, open(P + 'out/words.json', 'w'), ensure_ascii=False)
json.dump(rep, open(P + 'out/pick.json', 'w'), ensure_ascii=False, indent=1)
