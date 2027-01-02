"""يقص لقطة ناعمة من تسجيل شاشة الموبايل.
python tools/cut.py rec.mp4 menu 12.0-15.5 17-19 --speed 1.5 [--top 0.053] [--bottom 0] [--blend 2]
بيجمع الفترات، بيشيل الوقفات بينها، بيقص شريط الحالة من فوق (top)، وبيطلع public/menu.mp4"""
import argparse, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('rec'); ap.add_argument('name'); ap.add_argument('parts', nargs='+'); ap.add_argument('--speed', type=float, default=1); ap.add_argument('--top', type=float, default=.053); ap.add_argument('--bottom', type=float, default=0); ap.add_argument('--blend', type=int, default=1); ap.add_argument('--width', type=int, default=780); a = ap.parse_args()
P = [tuple(map(float, p.split('-'))) for p in a.parts]; s0 = max(0, min(p[0] for p in P) - 1); sel = '+'.join(f'between(t,{x-s0:.3f},{y-s0:.3f})' for x, y in P)
vf = f"crop=iw:trunc(ih*{1-a.top-a.bottom}/2)*2:0:ih*{a.top},scale={a.width}:-2:flags=lanczos,fps=60,select='{sel}',setpts=N/60/TB,tmix=frames={a.blend},setpts=PTS/{a.speed},fps=30"
o = f'public/{a.name}.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s0), '-t', str(max(p[1] for p in P) - s0 + .5), '-i', a.rec, '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', o], check=True)
print(o, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height,duration', '-of', 'csv=p=0', o], capture_output=True, text=True).stdout.strip())
