"""python tools/run.py doctor                      فحص البرامج والمكتبات
python tools/run.py stills 0.1 1.5 3.2           صور سريعة بالثواني -> out/stills.jpg
python tools/run.py stills --every 0.5 [--from 3 --to 7]
python tools/run.py render [--jobs 4]            الفيديو كامل + الفحص -> out/reel.mp4 و out/sheet.jpg
--id ps-9x16                                  نسخة معيّنة -> out/ps-9x16.mp4 و out/ps-9x16.sheet.jpg (المواعيد من cues.ps.json إن وجد)"""
import argparse, concurrent.futures as F, glob, json, os, shutil, subprocess, sys, time
ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['doctor', 'stills', 'render']); ap.add_argument('t', nargs='*', type=float); ap.add_argument('--every', type=float); ap.add_argument('--from', dest='a', type=float, default=0); ap.add_argument('--to', dest='b', type=float); ap.add_argument('--jobs', type=int, default=max(1, min(8, (os.cpu_count() or 4) // 2))); ap.add_argument('--id', default='Reel'); z = ap.parse_args()
CLI = ['node', 'node_modules/@remotion/cli/remotion-cli.js']
# متصفح موجود عالجهاز بدل تنزيل جديد (REEL_BROWSER)
BR = [f"--browser-executable={os.environ['REEL_BROWSER']}"] if os.environ.get('REEL_BROWSER') else []
def run(*c): r = subprocess.run([*CLI, *c, *(BR if c[0] != 'bundle' else []), '--log=error'], capture_output=True, text=True, encoding='utf8', errors='replace'); r.returncode and sys.exit((r.stdout + r.stderr)[-3000:])
def sheet(files, out, cols, w=270):
    from PIL import Image
    ims = [Image.open(f).convert('RGB') for f in files]; h = round(w * ims[0].height / ims[0].width); o = Image.new('RGB', (cols * w, -(-len(ims) // cols) * h))
    for i, m in enumerate(ims): o.paste(m.resize((w, h)), (i % cols * w, i // cols * h))
    o.save(out, quality=88); print(out, len(ims), 'pictures, left to right')
if z.cmd == 'doctor':
    bad = 0
    for n, c in (('node', ['node', '-v']), ('ffmpeg', ['ffmpeg', '-version']), ('ffprobe', ['ffprobe', '-version'])):
        ok = shutil.which(n); bad += not ok; print('OK  ' if ok else 'MISSING', n, subprocess.run(c, capture_output=True, text=True).stdout.split('\n')[0][:60] if ok else '')
    for m in ('numpy', 'PIL', 'faster_whisper'):
        try: __import__(m); print('OK  ', m)
        except ImportError: bad += 1; print('MISSING', m, '-> pip install -r requirements.txt')
    ok = os.path.exists(CLI[1]); bad += not ok; print('OK   remotion' if ok else 'MISSING remotion -> npm install'); sys.exit(bool(bad))
NAME = 'reel' if z.id == 'Reel' else z.id; SHEET, STILLS = ('out/sheet.jpg', 'out/stills.jpg') if z.id == 'Reel' else (f'out/{z.id}.sheet.jpg', f'out/{z.id}.stills.jpg')
os.makedirs('out', exist_ok=True); t0 = time.time()
if not os.path.exists('public/grain.png'):
    import numpy as np; from PIL import Image; Image.fromarray(np.random.default_rng(1).normal(128, 46, (400, 400)).clip(0, 255).astype('uint8')).save('public/grain.png')
run('bundle', 'src/index.tsx', '--public-dir=public', '--out-dir=out/bundle')
if z.cmd == 'stills':
    cu = f"cues.{z.id.split('-')[0]}.json"; L = json.load(open(cu if os.path.exists(cu) else 'cues.json', encoding='utf8'))['length']; ts = z.t
    if z.every: n = z.a; ts = []; 
    while z.every and n < (z.b or L): ts.append(n); n += z.every
    if not ts: sys.exit('give times in seconds or --every')
    for f in glob.glob('out/s_*.jpg'): os.remove(f)
    fs = [f'out/s_{i:03d}.jpg' for i in range(len(ts))]
    with F.ThreadPoolExecutor(min(4, z.jobs)) as x: list(x.map(lambda p: run('still', 'out/bundle', z.id, p[1], f'--frame={round(p[0]*30)}', '--scale=0.4', '--image-format=jpeg'), zip(ts, fs)))
    sheet(fs, STILLS, min(8, len(fs)))
else:
    run('render', 'out/bundle', z.id, f'out/{NAME}.mp4', '--codec=h264', '--crf=20', f'--concurrency={z.jobs}'); shutil.rmtree('out/_s', True); os.makedirs('out/_s')
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'out/{NAME}.mp4'], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'out/{NAME}.mp4', '-vf', f'fps={min(4, 60/d):.4f},scale=270:-1', '-q:v', '3', 'out/_s/%03d.jpg'], check=True); sheet(sorted(glob.glob('out/_s/*.jpg')), SHEET, 10)
    v = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'out/{NAME}.mp4', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr
    print(f'out/{NAME}.mp4', f'{d:.2f}s', f"{os.path.getsize(f'out/{NAME}.mp4')/1e6:.1f}MB", *[l.split('] ')[1] for l in v.split('\n') if 'mean_volume' in l or 'max_volume' in l] or ['NO SOUND (run tools/mix.py)'])
print(f'{time.time()-t0:.0f}s')
