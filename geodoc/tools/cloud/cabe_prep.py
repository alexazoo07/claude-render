#!/usr/bin/env python3
"""prep del video 'cuantos paises caben dentro de españa'
- baja whisper small (ct2) en trozos para usarlo en el contenedor
- lista voces de la libreria compartida ordenadas por uso (stats)
- transcribe los audios de referencia
uso: python3 -I tools/cloud/cabe_prep.py"""
import os, sys, json, subprocess, urllib.request
from pathlib import Path
R = Path(__file__).resolve().parents[2]
O = R / 'public/voices/ref_cabe'; O.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
sh = lambda c: subprocess.run(c, shell=True)

# 1) voces populares
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': KEY, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
keep = ['voice_id', 'public_owner_id', 'name', 'accent', 'gender', 'age', 'descriptive', 'use_case', 'category', 'language', 'locale',
        'cloned_by_count', 'usage_character_count_1y', 'usage_character_count_7d', 'rate', 'free_users_allowed', 'featured', 'description', 'verified_languages']
res = {}
for q in ['language=es&sort=usage_character_count_1y', 'language=es&sort=cloned_by_count', 'language=es&sort=trending',
          'language=es&use_cases=narrative_story&sort=usage_character_count_1y', 'language=es&use_cases=informative_educational&sort=usage_character_count_1y',
          'language=es&accent=peninsular&sort=usage_character_count_1y', 'language=es&accent=latin%20american&sort=usage_character_count_1y',
          'language=es&accent=mexican&sort=usage_character_count_1y']:
    try:
        vs = get('/v1/shared-voices?page_size=100&' + q).get('voices', [])
        res[q] = [{k: v.get(k) for k in keep} for v in vs]
        print(q, len(vs))
    except Exception as e:
        print('err', q, e)
try:
    mine = get('/v2/voices?page_size=100').get('voices', [])
    res['mine'] = [{k: v.get(k) for k in ['voice_id', 'name', 'category', 'labels', 'description']} for v in mine]
except Exception as e: print('mine err', e)
try: res['premade'] = [{k: v.get(k) for k in ['voice_id', 'name', 'category', 'labels']} for v in get('/v1/voices').get('voices', []) if v.get('category') == 'premade']
except Exception as e: print('premade err', e)
json.dump(res, open(O / 'voices_pop.json', 'w'), ensure_ascii=False, indent=1)

# 2) whisper small ct2 en trozos de 45 MB
sh('pip install -q faster-whisper huggingface_hub')
from huggingface_hub import snapshot_download
p = snapshot_download('Systran/faster-whisper-small', local_dir='/tmp/wsm')
W = O / 'wsm'; W.mkdir(exist_ok=True)
for f in Path(p).iterdir():
    if f.is_file() and f.stat().st_size > 45e6:
        sh(f'split -b 45M -d -a 2 "{f}" "{W}/{f.name}.part_"')
    elif f.is_file(): sh(f'cp "{f}" "{W}/"')

# 3) transcribir referencias
from faster_whisper import WhisperModel
import numpy as np
m = WhisperModel('/tmp/wsm', device='cpu', compute_type='int8', cpu_threads=4)
for n in ['arg', 'rus']:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(O / f'{n}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.float32)
    segs, _ = m.transcribe(a, language='es', word_timestamps=True, beam_size=3)
    out = [{'s': round(s.start, 2), 'e': round(s.end, 2), 't': s.text, 'w': [[w.word, round(w.start, 2), round(w.end, 2)] for w in (s.words or [])]} for s in segs]
    json.dump(out, open(O / f'{n}_tr.json', 'w'), ensure_ascii=False)
    print(n, len(out))
