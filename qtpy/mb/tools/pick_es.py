"""Elige, para cada frase del narrador, la toma que suena más a español nativo.
Puntuación = P(es) - P(en) de Whisper (detección de idioma) + parecido del texto transcrito con el guion.
Copia las elegidas a voice/ y escribe out/pick_es.json con las sospechosas."""
import json, sys, glob, os, re, shutil, subprocess, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
SRC = sys.argv[1:]
S = json.load(open('/home/claude/mb/data/script.json'))
m = WhisperModel('/home/claude/models/whisper-small-ct2', device='cpu', compute_type='int8')
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', ' ', s).split()
takes = {}
for d in SRC:
    for p in glob.glob(d + '/*__?.mp3'):
        lid, tk = os.path.basename(p)[:-4].split('__'); takes.setdefault(lid, []).append(p)
rep = {}
for lid in S['order']:
    if lid not in takes: continue
    best = None; res = []
    for p in sorted(takes[lid]):
        a = load(p)
        _, _, probs = m.detect_language(a); d = dict(probs)
        segs, _ = m.transcribe(a, language='es', beam_size=1)
        txt = ' '.join(s.text for s in segs)
        sim = difflib.SequenceMatcher(None, norm(S['lines'][lid]['text']), norm(txt)).ratio()
        sc = d.get('es', 0) - d.get('en', 0) + 0.5 * sim
        res.append({'take': os.path.basename(p), 'es': round(d.get('es', 0), 3), 'en': round(d.get('en', 0), 3), 'sim': round(sim, 2), 'score': round(sc, 3)})
        if best is None or sc > best[0]: best = (sc, p, res[-1])
    shutil.copy(best[1], f'/home/claude/mb/voice/{lid}.mp3')
    rep[lid] = {'best': best[2], 'all': res}
    flag = ' <<<' if best[2]['en'] > 0.3 or best[2]['es'] < 0.3 else ''
    print(lid, best[2], flag, flush=True)
json.dump(rep, open('/home/claude/mb/out/pick_es.json', 'w'), indent=1, ensure_ascii=False)
