#!/usr/bin/env python3
"""solo lectura: creditos de la cuenta y voces peruanas populares (no gasta nada)"""
import os, json, urllib.request
K = os.environ.get('ELEVENLABS_API_KEY', '').strip()
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': K, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
s = get('/v1/user/subscription')
print('SUB', {k: s.get(k) for k in ('tier', 'character_count', 'character_limit', 'next_character_count_reset_unix')})
seen = set()
for q in ['accent=peruvian&sort=usage_character_count_1y', 'accent=peruvian&sort=cloned_by_count', 'search=peruano&sort=usage_character_count_1y', 'search=peru&sort=cloned_by_count']:
    for g in ('male', ''):
        try: vs = get(f'/v1/shared-voices?page_size=30&language=es&{q}' + (f'&gender={g}' if g else '')).get('voices', [])
        except Exception as e: print('err', q, e); continue
        for v in vs:
            if v['voice_id'] in seen: continue
            seen.add(v['voice_id'])
            print('V', v['voice_id'], '|', v.get('name'), '|', v.get('accent'), '|', v.get('gender'), '|', v.get('age'), '|', v.get('use_case'), '| clon', v.get('cloned_by_count'), '| uso', v.get('usage_character_count_1y'), '|', (v.get('description') or '')[:90].replace('\n', ' '))
