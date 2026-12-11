#!/usr/bin/env python3
"""voces de otros idiomas (populares, conversacionales) hablando en español: muestra con multilingual_v2 y con v3"""
import os, json, urllib.request, urllib.error
from pathlib import Path
R = Path(__file__).resolve().parents[2]
O = R / 'public/voices/cabe_cand3'; O.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
def get(p):
    r = urllib.request.Request('https://api.elevenlabs.io' + p, headers={'xi-api-key': KEY, 'Accept': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
V = {'brian': 'nPczCjzI2devNBz1zQrb', 'adam': 'pNInz6obpgDQGcFmaJgB', 'charlie': 'IKne3meq5aSn9XLyUdCD', 'liam': 'TX3LPaxmHKxFdv7VOQHJ',
     'chris': 'iP95p4xoKVk53GoZ742B', 'eric': 'cjVigY5qzO86Huf0OWal', 'will': 'bIHbv24MWmeRgasZH58o', 'mark': 'UgBBYS2sOqTuMpoF3BR0',
     'roger': 'CwhRBWXzGAHq8TQ4Fs17', 'callum': 'N2lVS1w4EtoT3dETdrRx'}
TXT2 = '¿Cuántos países caben dentro de España? Alemania, la gran potencia de Europa... ¡entra! Y ya ocupa el setenta por ciento. ¿Y Francia? Imposible. No cabe.'
TXT3 = '[excited] ¿Cuántos países caben dentro de España? Alemania, la gran potencia de Europa... ¡entra! Y ya ocupa el setenta por ciento. [curious] ¿Y Francia? [laughs] Imposible. No cabe.'
def tts(vid, text, model, vs, out):
    body = {'text': text, 'model_id': model, 'language_code': 'es', 'voice_settings': vs}
    for b in (body, {k: v for k, v in body.items() if k != 'language_code'}):
        try:
            r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', data=json.dumps(b).encode(),
                                       method='POST', headers={'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
            open(out, 'wb').write(urllib.request.urlopen(r, timeout=180).read()); return 'ok'
        except urllib.error.HTTPError as e: err = f'{e.code} {e.read()[:200]}'
    return err
try: print('sub', {k: v for k, v in get('/v1/user/subscription').items() if k in ('tier', 'character_count', 'character_limit')})
except Exception as e: print('sub err', e)
# stats de las populares de la libreria (las premade no tienen)
try:
    st = {}
    for q in ['use_cases=conversational&sort=usage_character_count_1y', 'use_cases=social_media&sort=usage_character_count_1y', 'use_cases=narrative_story&sort=cloned_by_count']:
        for v in get(f'/v1/shared-voices?page_size=60&language=en&{q}').get('voices', []):
            st[v['voice_id']] = {k: v.get(k) for k in ['name', 'accent', 'gender', 'age', 'use_case', 'cloned_by_count', 'usage_character_count_1y', 'descriptive']}
    json.dump(st, open(O / 'en_pop.json', 'w'), ensure_ascii=False, indent=1)
except Exception as e: print('pop err', e)
for n, vid in V.items():
    print(n, 'v2', tts(vid, TXT2, 'eleven_multilingual_v2', {'stability': 0.32, 'similarity_boost': 0.8, 'style': 0.45, 'use_speaker_boost': True}, O / f'{n}_v2.mp3'))
    print(n, 'v3', tts(vid, TXT3, 'eleven_v3', {'stability': 0.5, 'similarity_boost': 0.8}, O / f'{n}_v3.mp3'))
