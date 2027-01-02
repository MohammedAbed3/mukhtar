"""وقت كل كلمة بالصوت (أساس مواعيد المشاهد) وبنفس الوقت فحص اللفظ.
python tools/hear.py public/voice.wav [--lang ar] [--model small]   أول مرة بينزّل الموديل"""
import argparse, subprocess
import numpy as np
from faster_whisper import WhisperModel
ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--lang', default='ar'); ap.add_argument('--model', default='small'); a = ap.parse_args()
m = WhisperModel(a.model, device='cpu', compute_type='int8', cpu_threads=4)
for f in a.files:
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    seg, _ = m.transcribe(np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, language=a.lang, beam_size=1, word_timestamps=True); print('==', f)
    for s in seg: print(' '.join(f'{w.word.strip()}[{w.start:.2f}-{w.end:.2f}]' for w in s.words), flush=True)
