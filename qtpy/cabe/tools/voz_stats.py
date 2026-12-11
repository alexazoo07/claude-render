"""cuanta entonacion tiene una voz: desviacion del tono en semitonos, rango, velocidad (silabas/s aprox) y P(es)"""
import sys, subprocess, numpy as np, parselmouth, json
def ld(p, sr=16000, ss=None, t=None):
    c = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss else []) + (['-t', str(t)] if t else []) + ['-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32).astype(np.float64)
def stats(a, sr=16000):
    snd = parselmouth.Sound(a, sr); pt = snd.to_pitch_ac(time_step=0.01, pitch_floor=70, pitch_ceiling=400)
    f = pt.selected_array['frequency']; f = f[f > 0]
    if len(f) < 20: return None
    st = 12 * np.log2(f / np.median(f))
    return {'sd_st': round(float(st.std()), 2), 'rango_st': round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1), 'f0': round(float(np.median(f)))}
if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(p.split('/')[-1], stats(ld(p)))
