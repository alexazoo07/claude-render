import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('/home/claude/models/whisper-small-ct2', device='cpu', compute_type='int8')
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
for p in sys.argv[1:]:
    a = load(p)
    _, _, probs = m.detect_language(a) if hasattr(m, 'detect_language') else (None, None, None)
    d = dict(probs)
    print(f"{p.split('/')[-1]:22s} es={d.get('es',0):.3f} en={d.get('en',0):.3f} pt={d.get('pt',0):.3f} it={d.get('it',0):.3f} gl={d.get('gl',0):.3f}")
