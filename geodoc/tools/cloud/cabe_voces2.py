#!/usr/bin/env python3
"""voces candidatas (español con acento latino, populares) en la cuenta 2 + una muestra de cada una con el mismo texto"""
import os, json, urllib.request, urllib.error
from pathlib import Path
R = Path(__file__).resolve().parents[2]
O = R / 'public/voices/cabe_cand'; O.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': KEY, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
def tts(vid, text, out):
    body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'language_code': 'es',
            'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.3, 'use_speaker_boost': True}}
    for b in (body, {k: v for k, v in body.items() if k != 'language_code'}):
        try:
            r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', data=json.dumps(b).encode(),
                                       method='POST', headers={'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
            open(out, 'wb').write(urllib.request.urlopen(r, timeout=120).read()); return 'ok'
        except urllib.error.HTTPError as e: err = f'{e.code} {e.read()[:200]}'
    return err
try: print('tier', get('/v1/user/subscription').get('tier'))
except Exception as e: print('sub err', e)
keep = ['voice_id', 'public_owner_id', 'name', 'accent', 'gender', 'age', 'descriptive', 'use_case', 'cloned_by_count', 'usage_character_count_1y', 'free_users_allowed', 'description', 'preview_url']
pool = {}
for acc in ['latin american', 'mexican', 'colombian', 'argentine', 'venezuelan', 'peruvian', 'chilean']:
    for srt in ['cloned_by_count', 'usage_character_count_1y']:
        try:
            for v in get(f'/v1/shared-voices?page_size=100&language=es&accent={acc.replace(" ", "%20")}&sort={srt}').get('voices', []):
                pool[v['voice_id']] = {k: v.get(k) for k in keep}
        except Exception as e: print('err', acc, e)
try: mine = [{k: v.get(k) for k in ['voice_id', 'name', 'category', 'labels']} for v in get('/v2/voices?page_size=100').get('voices', [])]
except Exception as e: mine = []; print('mine err', e)
json.dump({'pool': list(pool.values()), 'mine': mine}, open(O / 'pool.json', 'w'), ensure_ascii=False, indent=1)
# candidatas: narradores (narrative/informative/social) ordenados por clonaciones
def score(v): return (v['cloned_by_count'] or 0) + (v['usage_character_count_1y'] or 0) / 2000
good_uc = {'narrative_story', 'informative_educational', 'social_media', 'entertainment_tv', 'conversational', 'advertisement'}
males = sorted([v for v in pool.values() if v['gender'] == 'male' and v['use_case'] in good_uc], key=score, reverse=True)
fem = sorted([v for v in pool.values() if v['gender'] == 'female' and v['use_case'] in good_uc], key=score, reverse=True)
cand, seen = [], set()
for v in males[:10] + fem[:3]:
    n = v['name'].split(' - ')[0].strip().lower()
    if n in seen: continue
    seen.add(n); cand.append(v)
TXT = '¿Cuántos países caben dentro de España? Alemania, la gran potencia de Europa... ¡entra! Y ya ocupa el setenta por ciento. ¿Y Francia? Imposible. No cabe.'
res = []
for i, v in enumerate(cand):
    st = tts(v['voice_id'], TXT, O / f'{i + 1:02d}_{v["voice_id"]}.mp3')
    print(i + 1, v['name'], v['accent'], v['cloned_by_count'], v['usage_character_count_1y'], st)
    res.append(dict(v, n=i + 1, tts=st))
json.dump(res, open(O / 'cand.json', 'w'), ensure_ascii=False, indent=1)
