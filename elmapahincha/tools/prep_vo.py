# prep_sal.py <srcdir> ... -> public/voliga/<id>.wav trimmed; updates src/liga/vo.json with real durations
import sys, json, glob, os, subprocess
import numpy as np
NM = sys.argv[1]
VP = f'src/{NM}/vo.json'
vo = json.load(open(VP)) if os.path.exists(VP) else {}
os.makedirs(f'public/vo_{NM}', exist_ok=True)
for src in sys.argv[2:]:
    for mp in sorted(glob.glob(f'{src}/*.mp3')):
        k = os.path.basename(mp)[:-4]
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
        a = np.frombuffer(raw, np.float32); thr = 10 ** (-42 / 20)
        idx = np.where(np.abs(a) > thr)[0]; lead = max(0, idx[0] / 48000 - 0.03); tail = idx[-1] / 48000 + 0.08
        o = f'public/vo_{NM}/{k}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{lead:.3f}', '-to', f'{tail:.3f}', '-i', mp, '-ar', '48000', '-ac', '2', o], check=True)
        vo[k] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o]).decode()), 3)
json.dump(vo, open(VP, 'w'), indent=0)
print(round(sum(vo.values()), 1), len(vo))
