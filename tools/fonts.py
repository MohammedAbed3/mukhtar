"""Keeps fonts on this computer, so renders do not need the internet.
python fonts.py "Cairo:400,700" "Tajawal:400,700"      Google Fonts   -> tools/fonts/<slug>/<weight>-<n>.woff2 + font.json
python fonts.py --fontshare "pilcrow-rounded:400,700"  Fontshare
python fonts.py --to <video>/public/fonts cairo tajawal   copy into a video project"""
import json, os, re, shutil, subprocess, sys, time, urllib.parse
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts'); UA = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130 Safari/537.36'
def get(u):
    for i in range(6):
        try: return subprocess.run(['curl', '-sSfgL', '-m', '40', '-A', UA, u], capture_output=True, check=True).stdout  # curl uses the Windows certificates
        except Exception as e: err = e; time.sleep(3)
    sys.exit(f'download failed: {u}: {err}')
a = sys.argv[1:]
if not a: sys.exit(__doc__)
if a[0] == '--to':
    for s in a[2:]: shutil.copytree(os.path.join(ROOT, s), os.path.join(a[1], s), dirs_exist_ok=True); print(s)
    sys.exit()
share = a[0] == '--fontshare'
for spec in a[share:]:
    fam, ws = spec.split(':'); slug = fam.lower().replace(' ', '-'); d = os.path.join(ROOT, slug); os.makedirs(d, exist_ok=True)
    css = get(f'https://api.fontshare.com/v2/css?f[]={slug}@{ws}&display=swap' if share else f'https://fonts.googleapis.com/css2?family={urllib.parse.quote_plus(fam)}:wght@{ws.replace(",", ";")}&display=swap').decode()
    faces, seen = [], {}
    for sub, b in re.findall(r'(?:/\*\s*([\w-]+)\s*\*/\s*)?@font-face\s*\{(.*?)\}', css, re.S):
        if sub and sub not in ('arabic', 'latin', 'latin-ext'): continue
        w = re.search(r'font-weight:\s*(\d+)', b)[1]; u = re.search(r"url\(['\"]?([^'\")]+\.woff2)", b); rng = re.search(r'unicode-range:\s*([^;]+)', b)
        if not u or 'italic' in b: continue
        u = u[1] if u[1].startswith('http') else 'https:' + u[1]
        if u not in seen: seen[u] = f'{w}-{len(seen)}.woff2'; open(os.path.join(d, seen[u]), 'wb').write(get(u))
        faces.append({'weight': w, 'file': seen[u], **({'range': rng[1].strip()} if rng else {})})
    if not faces: sys.exit(f'nothing found for {spec}')
    json.dump({'family': fam, 'faces': faces}, open(os.path.join(d, 'font.json'), 'w'), indent=1); print(slug, len(faces), 'faces', len(seen), 'files')
