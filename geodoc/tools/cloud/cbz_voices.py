#!/usr/bin/env python3
"""Countryballs zombi (canal en inglés): busca voces de ElevenLabs que hablen INGLÉS con acento de cada país.
  python3 -I tools/cloud/cbz_voices.py list <tag>   -> public/voices/<tag>/list.json"""
import json, os, sys, urllib.request, urllib.parse
from pathlib import Path
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip(); BASE = 'https://api.elevenlabs.io'
ROOT = Path(__file__).resolve().parents[2]
def get(path):
    r = urllib.request.Request(BASE + path, headers={'xi-api-key': KEY, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
mode, tag = sys.argv[1], sys.argv[2]
out = ROOT / 'public/voices' / tag; out.mkdir(parents=True, exist_ok=True)
keep = lambda v: {k: v.get(k) for k in ('voice_id', 'public_owner_id', 'name', 'accent', 'gender', 'age', 'descriptive', 'use_case', 'language', 'locale', 'description', 'cloned_by_count', 'usage_character_count_1y', 'category')}
res = {'mine': [], 'shared': {}}
try:
    for v in get('/v2/voices?page_size=100').get('voices', []):
        res['mine'].append({'voice_id': v['voice_id'], 'name': v.get('name'), 'labels': v.get('labels'), 'category': v.get('category')})
except Exception as e: print('mine err', e)
ACC = ['american', 'british', 'australian', 'canadian', 'mexican', 'latin american', 'spanish', 'peninsular', 'brazilian', 'french', 'german',
       'italian', 'japanese', 'chilean', 'argentine', 'indian', 'irish', 'scottish', 'dutch', 'belgian', 'swiss', 'russian', 'korean', 'chinese']
for acc in ACC:
    vs = []
    for g in ('male', 'female'):
        try: vs += [keep(v) for v in get('/v1/shared-voices?page_size=30&language=en&gender=%s&accent=%s' % (g, urllib.parse.quote(acc))).get('voices', [])]
        except Exception as e: print('err', acc, g, e)
    res['shared'][acc] = vs; print(acc, len(vs))
try: print('subscription', get('/v1/user/subscription').get('tier'), get('/v1/user/subscription').get('character_count'), get('/v1/user/subscription').get('character_limit'))
except Exception as e: print('sub err', e)
json.dump(res, open(out / 'list.json', 'w'), ensure_ascii=False, indent=0)
