#!/usr/bin/env python3
"""ElevenLabs helper run inside GitHub Actions (key from the ELEVENLABS_API_KEY secret; never printed).
modes:
  list            -> out/voices.json (voices in the account + shared library search for Spanish)
  tts <job.json>  -> out/<id>.mp3 + out/<id>.json (character timestamps) per line
job.json = {"model": "eleven_v3", "lines": [{"id": "l01", "voice": "<voice_id>", "text": "[excited] ¡Hola!", "stability": 0.4}]}
"""
import json, os, sys, base64, urllib.request, urllib.error, urllib.parse
KEY = os.environ.get('ELEVENLABS_API_KEY', '').strip()
BASE = 'https://api.elevenlabs.io'
OUT = 'out'; os.makedirs(OUT, exist_ok=True)
def raw(path, body):
    r = urllib.request.Request(BASE + path, data=json.dumps(body).encode(), method='POST', headers={'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    return urllib.request.urlopen(r, timeout=300).read()
def isolate(audio):
    # ElevenLabs Voice Isolator: removes any background noise, keeps only the voice
    bnd = '----emh198boundary'
    body = (f'--{bnd}\r\nContent-Disposition: form-data; name="audio"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n').encode() + audio + f'\r\n--{bnd}--\r\n'.encode()
    r = urllib.request.Request(BASE + '/v1/audio-isolation', data=body, method='POST', headers={'xi-api-key': KEY, 'Content-Type': f'multipart/form-data; boundary={bnd}', 'Accept': 'audio/mpeg'})
    return urllib.request.urlopen(r, timeout=300).read()
def req(method, path, body=None):
    import time
    data = json.dumps(body).encode() if body is not None else None
    for att in range(6):
        r = urllib.request.Request(BASE + path, data=data, method=method, headers={'xi-api-key': KEY, 'Content-Type': 'application/json', 'Accept': 'application/json'})
        try:
            return json.load(urllib.request.urlopen(r, timeout=300))
        except urllib.error.HTTPError as e:
            msg = e.read()[:800].decode('utf8', 'replace'); print('HTTP', e.code, path, msg)
            if e.code in (429, 500, 502, 503, 504) and att < 5: time.sleep(8 * (att + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError) as e:
            print('net err', e)
            if att < 5: time.sleep(8 * (att + 1)); continue
            raise
def list_voices():
    try: mine = req('GET', '/v2/voices?page_size=100')
    except Exception: mine = {}
    shared = {'voices': []}
    for acc in ['mexican', 'argentine', 'colombian', 'chilean', 'peninsular', 'latin american', 'caribbean', 'venezuelan', 'peruvian', 'cuban']:
        try: shared['voices'] += [dict(v, _q=acc) for v in req('GET', '/v1/shared-voices?page_size=60&language=es&gender=male&accent=' + acc.replace(' ', '%20')).get('voices', [])]
        except Exception as e: print('shared err', acc, e)
    for lang, acc in [('pt', 'brazilian'), ('es', 'bolivian'), ('es', 'paraguayan'), ('es', 'ecuadorian'), ('es', 'uruguayan'), ('es', 'guatemalan'), ('es', 'central american'), ('en', 'american'), ('en', 'southern american')]:
        try: shared['voices'] += [dict(v, _q=acc) for v in req('GET', f"/v1/shared-voices?page_size=40&language={lang}&gender=male&accent=" + acc.replace(' ', '%20')).get('voices', [])]
        except Exception as e: print('shared err', acc, e)
    json.dump({'mine': mine, 'shared_es': shared}, open(f'{OUT}/voices.json', 'w'), ensure_ascii=False, indent=1)
    print('mine', len(mine.get('voices', [])), 'shared_es', len(shared.get('voices', [])))
    try:
        m = req('GET', '/v1/models'); json.dump(m, open(f'{OUT}/models.json', 'w'), indent=1); print('models', [x.get('model_id') for x in m])
    except Exception as e: print('models err', e)
    try: print('subscription', req('GET', '/v1/user/subscription').get('tier'))
    except Exception: pass

def check(job_path):
    # para cada voice_id: ¿existe en la cuenta?, ¿está en la biblioteca (dueño)?, ¿funciona TTS directo?
    ids = json.load(open(job_path))['voices']; res = {}
    for vid in ids:
        r = {}
        try: r['get'] = req('GET', f'/v1/voices/{vid}').get('name')
        except Exception as e: r['get'] = None
        try:
            sv = req('GET', f'/v1/shared-voices?page_size=5&search={vid}').get('voices', [])
            r['shared'] = [(x.get('public_owner_id'), x.get('voice_id'), x.get('name')) for x in sv if x.get('voice_id') == vid]
        except Exception as e: r['shared'] = str(e)[:80]
        try:
            raw(f'/v1/text-to-speech/{vid}?output_format=mp3_22050_32', {'text': 'Hi.', 'model_id': 'eleven_flash_v2_5'}); r['tts'] = True
        except Exception as e: r['tts'] = str(e)[:120]
        res[vid] = r; print(vid, r)
    json.dump(res, open(f'{OUT}/check.json', 'w'), indent=1)
def search(job_path):
    res = {}
    for q in json.load(open(job_path))['q']:
        qs = '&'.join(f'{k}={urllib.parse.quote(str(v))}' for k, v in q.items() if k != 'tag')
        try:
            vs = req('GET', '/v1/shared-voices?page_size=12&sort=trending&' + qs).get('voices', [])
            res[q['tag']] = [{'id': v['voice_id'], 'owner': v.get('public_owner_id'), 'name': v.get('name'), 'acc': v.get('accent'), 'lang': v.get('language'), 'age': v.get('age'), 'use': v.get('usage_character_count_1y'), 'cl': v.get('cloned_by_count'), 'desc': (v.get('description') or '')[:90]} for v in vs]
        except Exception as e: res[q['tag']] = str(e)[:200]
    json.dump(res, open(f'{OUT}/search.json', 'w'), ensure_ascii=False, indent=1)
    for k, v in res.items():
        print('==', k)
        for x in (v if isinstance(v, list) else [])[:8]: print('  ', x['id'], x['name'], x['acc'], x['age'], x['use'], x['cl'])
def usage(job_path=None):
    # saldo de créditos (no gasta nada)
    sub = req('GET', '/v1/user/subscription')
    u = {k: sub.get(k) for k in ['tier', 'character_count', 'character_limit', 'next_character_count_reset_unix']}
    print('USAGE', json.dumps(u)); json.dump(u, open(f'{OUT}/usage.json', 'w'))
    if job_path: check(job_path)
def addv(job_path):
    for o, vid, name in json.load(open(job_path))['add']:
        try: print(vid, req('POST', f'/v1/voices/add/{o}/{vid}', {'new_name': name[:40]}))
        except Exception as e: print('add fail', vid, e)
def tts(job_path):
    job = json.load(open(job_path)); model = job.get('model', 'eleven_v3')
    for ln in job['lines']:
        if ln.get('sfx'):
            # sound effect from a text prompt (ElevenLabs sound generation)
            try:
                audio = raw('/v1/sound-generation', {'text': ln['sfx'], 'duration_seconds': ln.get('dur', 5), 'prompt_influence': ln.get('infl', 0.5)})
                open(f"{OUT}/{ln['id']}.mp3", 'wb').write(audio); print(ln['id'], 'sfx ok')
            except Exception as e: print('sfx failed', ln['id'], e)
            continue
        vs = {'stability': ln.get('stability', 0.4), 'similarity_boost': ln.get('similarity', 0.8), 'style': ln.get('style', 0.6), 'use_speaker_boost': True}
        if model.startswith('eleven_v3') or model.startswith('eleven_v4'): vs = {'stability': ln.get('stability', 0.5)}
        body = {'text': ln['text'], 'model_id': ln.get('model', model), 'voice_settings': vs, 'language_code': ln.get('language', 'es')}
        if model != 'eleven_v3' and 'speed' in ln: body['voice_settings']['speed'] = ln['speed']
        if ln.get('owner'):
            try: req('POST', f"/v1/voices/add/{ln['owner']}/{ln['voice']}", {'new_name': ln.get('name', ln['voice'])[:40]})
            except Exception as e: print('add voice (maybe already added)', ln['voice'])
        if job.get('plain'):
            audio = None
            for vid in [ln['voice']] + ln.get('fallback', []):
                for b3 in (dict(body), {k: v for k, v in body.items() if k != 'language_code'}):
                    try: audio = raw(f"/v1/text-to-speech/{vid}?output_format=mp3_44100_192", b3); break
                    except Exception as e: print('plain failed', ln['id'], vid, e)
                if audio: break
            if not audio: print('SKIPPED', ln['id']); continue
            if job.get('isolate'):
                open(f"{OUT}/{ln['id']}_raw.mp3", 'wb').write(audio)
                try: audio = isolate(audio); print(ln['id'], 'isolated')
                except Exception as e: print('isolate failed', ln['id'], e)
            open(f"{OUT}/{ln['id']}.mp3", 'wb').write(audio)
            json.dump({'id': ln['id'], 'text': ln['text']}, open(f"{OUT}/{ln['id']}.json", 'w'), ensure_ascii=False)
            print(ln['id'], 'ok'); continue
        d = None
        for m in [body['model_id'], 'eleven_v3', 'eleven_multilingual_v2']:
            body['model_id'] = m
            if m == 'eleven_multilingual_v2': body['voice_settings'] = {'stability': 0.35, 'similarity_boost': 0.8, 'style': 0.7, 'use_speaker_boost': True}; body['text'] = __import__('re').sub(r'\[[^\]]*\]\s*', '', body['text'])
            try:
                d = req('POST', f"/v1/text-to-speech/{ln['voice']}/with-timestamps?output_format=mp3_44100_192", body); break
            except Exception:
                try:
                    b2 = dict(body); b2.pop('language_code', None); d = req('POST', f"/v1/text-to-speech/{ln['voice']}/with-timestamps?output_format=mp3_44100_192", b2); break
                except Exception: print('model failed', m)
        print(ln['id'], 'model', body['model_id'])
        audio = base64.b64decode(d['audio_base64'])
        if job.get('full_audio', False):
            # the timestamps endpoint can truncate the last syllable with v3: fetch the complete audio from the plain endpoint
            try:
                b3 = dict(body)
                audio = raw(f"/v1/text-to-speech/{ln['voice']}?output_format=mp3_44100_192", b3)
            except Exception as e:
                try:
                    b3.pop('language_code', None); audio = raw(f"/v1/text-to-speech/{ln['voice']}?output_format=mp3_44100_192", b3)
                except Exception as e2: print('plain endpoint failed, keeping timestamped audio', ln['id'])
        open(f"{OUT}/{ln['id']}.mp3", 'wb').write(audio)
        al = d.get('normalized_alignment') or d.get('alignment') or {}
        json.dump({'id': ln['id'], 'text': ln['text'], 'chars': al.get('characters', []), 'start': al.get('character_start_times_seconds', []), 'end': al.get('character_end_times_seconds', [])}, open(f"{OUT}/{ln['id']}.json", 'w'), ensure_ascii=False)
        print(ln['id'], 'ok')
def history(job_path=None):
    # historial de generaciones (no gasta nada): voz, fecha y texto
    out=[]; last=None
    for _ in range(15):
        q='/v1/history?page_size=1000'+(f'&start_after_history_item_id={last}' if last else '')
        d=req('GET', q); it=d.get('history', [])
        for h in it: out.append({'d': h.get('date_unix'), 'voice_id': h.get('voice_id'), 'voice': h.get('voice_name'), 'model': h.get('model_id'), 't': (h.get('text') or '')[:120]})
        if not d.get('has_more') or not it: break
        last=d.get('last_history_item_id')
    json.dump(out, open(f'{OUT}/history.json','w'), ensure_ascii=False, indent=0); print('history', len(out))
if __name__ == '__main__':
    if not KEY: sys.exit('ELEVENLABS_API_KEY secret missing')
    print('key length', len(KEY))
    m = sys.argv[1]
    {'list': lambda: list_voices(), 'history': lambda: history(), 'check': lambda: check(sys.argv[2]), 'add': lambda: addv(sys.argv[2]), 'search': lambda: search(sys.argv[2]), 'usage': lambda: usage(sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else None)}.get(m, lambda: tts(sys.argv[2]))()
