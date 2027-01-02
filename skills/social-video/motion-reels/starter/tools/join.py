"""يركّب لقطات الصوت بأماكنها: python tools/join.py voice/p1_a.wav@0.3 voice/p2_b.wav@9.5  ->  public/voice.wav"""
import subprocess, sys
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'public/voice.wav'   # --out public/voice.en.wav
a = [x.rsplit('@', 1) for x in sys.argv[1:] if '@' in x]; f = ''.join(f'[{i}]aresample=48000,adelay={int(float(t)*1000)}:all=1[a{i}];' for i, (_, t) in enumerate(a))
subprocess.run(['ffmpeg', '-v', 'error', '-y', *[z for p, _ in a for z in ('-i', p)], '-filter_complex', f + ''.join(f'[a{i}]' for i in range(len(a))) + f'amix={len(a)}:normalize=0', '-ac', '1', OUT], check=True); print(OUT)
