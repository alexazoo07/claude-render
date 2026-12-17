#!/usr/bin/env python3
"""solo lectura: creditos + voces con acento chileno/ecuatoriano/boliviano/argentino (no gasta nada)"""
import os, json, urllib.request
K = os.environ.get('ELEVENLABS_API_KEY', '').strip()
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': K, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
s = get('/v1/user/subscription')
print('SUB', {k: s.get(k) for k in ('tier', 'character_count', 'character_limit')})
for acc in ['chilean', 'ecuadorian', 'bolivian', 'colombian', 'venezuelan', 'argentine']:
    seen = set()
    for q in [f'accent={acc}&sort=usage_character_count_1y', f'search={acc}&sort=usage_character_count_1y']:
        try: vs = get(f'/v1/shared-voices?page_size=12&language=es&gender=male&{q}').get('voices', [])
        except Exception as e: print('err', q, e); continue
        for v in vs:
            if v['voice_id'] in seen: continue
            seen.add(v['voice_id'])
            print('V', acc, v['voice_id'], '|', v.get('name'), '|', v.get('accent'), '|', v.get('age'), '|', v.get('use_case'), '| uso', v.get('usage_character_count_1y'), '| owner', v.get('public_owner_id'), '|', (v.get('description') or '')[:70].replace('\n', ' '))
