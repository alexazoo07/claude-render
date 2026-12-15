# build.py <key> : voces -> wavs recortados + timeline + mezcla
# python3 tools/gen/build.py cruz [--speed 1.15]
import json, os, sys, subprocess, importlib, glob
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from lib import build, cues, FPS, secf
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
key = sys.argv[1]
SPEED = float(sys.argv[sys.argv.index('--speed') + 1]) if '--speed' in sys.argv else 1.18
CSPEED = float(sys.argv[sys.argv.index('--cspeed') + 1]) if '--cspeed' in sys.argv else 1.06
mod = importlib.import_module(key); S = mod.S
dual = len(S.langs) > 1
vo = {}
for lang in S.langs:
    src = f'/tmp/el/g_{key}_{lang}'
    if not os.path.isdir(src):
        os.makedirs('/tmp/el', exist_ok=True)
        subprocess.run(f'cd /home/claude/claude-render && git fetch -q origin elevenlabs-out && git archive origin/elevenlabs-out g_{key}_{lang} | tar -x -C /tmp/el', shell=True, check=True)
    od = f'public/vo_g_{key}_{lang}'; os.makedirs(od, exist_ok=True)
    vo[lang] = {}
    for l in S.lines:
        mp = f'{src}/{l["id"]}.mp3'
        assert os.path.exists(mp), mp
        sp = SPEED if l['who'] == 'N' else CSPEED
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
        a = np.frombuffer(raw, np.float32); thr = 10 ** (-42 / 20)
        idx = np.where(np.abs(a) > thr)[0]; lead = max(0, idx[0] / 48000 - 0.03); tail = idx[-1] / 48000 + 0.08
        o = f'{od}/{l["id"]}.wav'
        if not os.path.exists(o) or '--redo' in sys.argv:
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{lead:.3f}', '-to', f'{tail:.3f}', '-i', mp, '-af', f'atempo={sp}', '-ar', '48000', '-ac', '2', o], check=True)
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o]).decode())
        al = json.load(open(f'{src}/{l["id"]}.json')) if os.path.exists(f'{src}/{l["id"]}.json') else {}
        from lib import words_of
        ws = words_of(al, 1.0)
        ws = [{'w': w['w'], 's': max(0, (w['s'] - lead) / sp), 'e': max(0, (w['e'] - lead) / sp)} for w in ws]
        vo[lang][l['id']] = {'dur': round(d, 3), 'words': ws}
os.makedirs('src/gen/tl', exist_ok=True); os.makedirs('out/gen', exist_ok=True)
for lang in S.langs:
    tl = build(S, vo, lang, dual)
    json.dump(tl, open(f'src/gen/tl/{key}_{lang}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    mus = [[secf(tl, n), m] for n, m in S.music]
    c = cues(tl, f'vo_g_{key}_{lang}', mus)
    json.dump(c, open(f'out/gen/cues_{key}_{lang}.json', 'w'))
    print(key, lang, 'total', tl['total'], f"{tl['total'] / FPS / 60:.2f} min", 'events', len(tl['ev']))
    if '--mix' in sys.argv:
        env = dict(os.environ, VODIR=f'vo_g_{key}_{lang}')
        subprocess.run(['python3', 'tools/mixliga.py', f'out/gen/cues_{key}_{lang}.json', f'out/gen/{key}_{lang}.wav'], check=True, env=env)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'out/gen/{key}_{lang}.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', f'audio/g_{key}_{lang}.m4a'], check=True)
        print('audio ok', f'audio/g_{key}_{lang}.m4a')
