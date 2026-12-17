#!/usr/bin/env python3
"""voces del video de montañas: resuelve el dueño de las voces de la libreria (owner 'SHARED') y llama a elevenlabs.py tts"""
import os, sys, json, subprocess, urllib.request, urllib.parse
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
K = os.environ.get('ELEVENLABS_API_KEY', '').strip()
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': K, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
job = json.load(open(ROOT / sys.argv[1])); tag = sys.argv[2]
own = {}
for l in job['lines']:
    if l.get('owner') == 'SHARED' and l['voice'] not in own:
        vid = l['voice']; o = None
        for q in ['accent=peruvian&sort=usage_character_count_1y', 'accent=peruvian&sort=cloned_by_count', 'search=' + urllib.parse.quote('Jair Solano')]:
            for v in get(f'/v1/shared-voices?page_size=100&language=es&{q}').get('voices', []):
                if v['voice_id'] == vid: o = v.get('public_owner_id'); break
            if o: break
        print('owner', vid, bool(o)); own[vid] = o
for l in job['lines']:
    if l.get('owner') == 'SHARED':
        if own.get(l['voice']): l['owner'] = own[l['voice']]
        else: l.pop('owner')
p = ROOT / 'qt' / ('_res_' + Path(sys.argv[1]).name); json.dump(job, open(p, 'w'), ensure_ascii=False)
out = ROOT / 'public/voices' / tag; out.mkdir(parents=True, exist_ok=True)
sys.exit(subprocess.run([sys.executable, '-I', str(ROOT / 'tools/cloud/elevenlabs.py'), 'tts', str(p)], env={**os.environ, 'EL_OUT': str(out)}).returncode)
