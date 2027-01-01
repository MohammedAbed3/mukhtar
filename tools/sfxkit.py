"""Downloads SFX Kit by Wyzowl (320 ad and motion-graphics effects, CC0) into library/sounds/raw/kit. Pinned version, every file checked by sha256. Run again to resume."""
import hashlib, json, os, re, subprocess, sys
V = '92780e7ab0cdfb557497a988089c47f46e8c7412'; B = f'https://raw.githubusercontent.com/wyzowl/sfx-kit/{V}/'
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'library', 'sounds', 'raw', 'kit'); os.makedirs(D, exist_ok=True); J = D + '/sounds.json'
if not os.path.exists(J): subprocess.run(['curl', '-sSfL', '-m', '90', '--retry', '3', B + 'sounds.json', '-o', J], check=True)
S = [s for s in json.load(open(J, encoding='utf8'))['sounds'] if re.fullmatch(r'sounds/[a-z0-9-]+/[a-z0-9-]+\.wav', s['file']) and re.fullmatch(r'[a-z0-9-]+', s['id'])]
p = lambda s: f"{D}/{s['id']}.wav"; good = lambda s: os.path.exists(p(s)) and hashlib.sha256(open(p(s), 'rb').read()).hexdigest() == s['sha256']
for k in range(4):
    L = [s for s in S if not good(s)]; print(k, 'missing', len(L), flush=True)
    if not L: break
    subprocess.run(['curl', '-sSfL', '-Z', '--parallel-max', '8', '--retry', '2', '-m', '900', '-K', '-'], input='\n'.join(f'url = "{B}{s["file"]}"\noutput = "{p(s)}"' for s in L).replace('\\', '/'), text=True, encoding='utf8')   # the list goes through stdin: a command line is too short on Windows
bad = [s for s in S if not good(s)]; [os.remove(p(s)) for s in bad if os.path.exists(p(s))]; print('ready', len(S) - len(bad), 'of', len(S)); sys.exit(bool(bad))
