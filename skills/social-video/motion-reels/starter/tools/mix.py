"""يمزج الصوت: تعليق (إن وجد) + مؤثرات وإيقاع مولّدين بالكود، بدون موسيقى مرخّصة.
python tools/mix.py  ->  public/mix.wav   (المواعيد من cues.json بالثواني)"""
import json, os, subprocess, sys, wave
import numpy as np
LG = sys.argv[1] if len(sys.argv) > 1 else ''; OUT = f'public/mix.{LG}.wav' if LG else 'public/mix.wav'   # python tools/mix.py en -> cues.en.json, public/mix.en.wav
C = json.load(open(f'cues.{LG}.json' if LG else 'cues.json', encoding='utf8')); R = 48000; L = C['length']; N = int(R * L); rng = np.random.default_rng(3)
fx = np.zeros(N); bed = np.zeros(N)
def put(b, x, t, g):
    i = int(t * R)
    if i < 0: x, i = x[-i:], 0
    n = min(len(x), N - i)
    if n > 0: b[i:i + n] += x[:n] * g
def band(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / R); X *= np.exp(-((np.log(q + 1) - np.log((lo * hi) ** .5)) ** 2) / (2 * (np.log(hi / lo) / 2.4) ** 2)); x = np.fft.irfft(X, n); return x / np.abs(x).max()
def whoosh(d, lo, hi): n = int(d * R); return band(n, lo, hi) * np.sin(np.pi * np.linspace(0, 1, n) ** 1.6) ** 2
def hit(f0, f1, d): t = np.arange(int(d * R)) / R; return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 22)) / R) * np.exp(-t * 6.5)
def tick(f, d): t = np.arange(int(d * R)) / R; return np.sin(2 * np.pi * f * t) * np.exp(-t * 90)
for q in C['whoosh']: put(fx, whoosh(.5, 300, 4200), q - .1, .25)
for q in C['big']: put(fx, whoosh(.75, 180, 5200), q - .2, .38); put(fx, hit(95, 34, 1.1), q + .2, .45)
for q in C['tap']: put(fx, tick(1500, .07), q, .42); put(fx, hit(220, 90, .14), q, .3)
for q in C['tick']: put(fx, tick(1400, .05), q, .28)
t = np.arange(int(2.4 * R)) / R
for q in C['chime']: put(fx, sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (2 + k * .5)) for k, f in enumerate((329.6, 493.9, 659.3, 987.8))) / 4, q, .38)
bt = 60 / C['bpm']; s0 = C.get('beat_from', 0); quiet = lambda s: any(a <= s < b for a, b in C['quiet'])
i = 0
while s0 + i * bt < L - 1.2:
    s = s0 + i * bt; i += 1
    if quiet(s): continue
    put(bed, hit(75, 42, .3), s, .26); put(bed, band(int(.05 * R), 6000, 14000) * np.exp(-np.arange(int(.05 * R)) / R * 70), s + bt / 2, .055)
bar = 4 * bt; roots = (98.0, 82.4, 65.4, 73.4)
for b0 in range(-int(s0 / bar) - 1, int(L / bar) + 1):
    s = s0 + b0 * bar
    if s < 0 or s > L - 2: continue
    f0 = roots[b0 % 4]; tt = np.arange(int(bar * 1.05 * R)) / R; env = np.minimum(1, tt / .1) * np.minimum(1, (bar * 1.05 - tt) / .2)
    put(bed, sum(np.sin(2 * np.pi * f0 * m * tt + .5 * np.sin(2 * np.pi * .7 * tt)) for m in (1, 1.5, 2, 3)) * env, s, .042)
    if b0 >= 0:
        for k in range(8): a = np.arange(int(.22 * R)) / R; put(bed, np.sin(2 * np.pi * f0 * (4, 6, 8, 6, 4, 8, 6, 12)[k] * a) * np.exp(-a * 14), s + k * bt / 2, .07)
v = np.zeros(N); duck = 1.0
if C.get('voice') and os.path.exists(C['voice']):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', C['voice'], '-ar', str(R), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
    if len(x) > N: print(f'WARNING: voice is {len(x)/R:.2f}s, video is {L}s: the end will be cut')
    m = min(N, len(x)); v[:m] = x[:m]; v = v / max(1e-9, np.abs(v).max()); w = int(.12 * R)
    c = np.cumsum(np.concatenate([[0], np.abs(v)])); e = np.zeros(N); h = w // 2; idx = np.arange(N); e = (c[np.minimum(idx + h, N)] - c[np.maximum(idx - h, 0)]) / w
    duck = 1 - .58 * np.clip(e * 9, 0, 1)   # الموسيقى بتوطى لما في كلام
else: print('no voice file: music and effects only')
T = np.arange(N) / R; m = np.tanh((v * .96 + (bed * .45 + fx * .47) * duck) * np.minimum(1, (L - T) / .8) * 1.05); m = m / np.abs(m).max() * .93
w = wave.open(OUT, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close(); print(OUT, L, 's')
