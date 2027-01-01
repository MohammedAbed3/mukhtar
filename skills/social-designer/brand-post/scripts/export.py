"""HTML -> exact PNG, plus a check sheet. Needs only Python + Pillow and a browser: tools/browser, or an installed Chrome or Edge.
python export.py post.html 1080x1350 [--margin 72] [--top 0] [--bottom 0] [--min 28]
Writes post.png (deliver) and post.check.png (look at it: phone size, blurred three greys, 3:4 profile grid crop).
Prints FAIL / WARN lines. Exit code 1 when something must be fixed.
--top / --bottom: pixels covered by the app (story, reel cover). Elements with data-bleed are decoration and may cross the margin."""
import argparse, html, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
sys.stdout.reconfigure(encoding='utf-8')
def find_chrome():
    """The browser in tools/browser if there is one, otherwise an installed Chrome, Edge or Chromium."""
    own = Path(__file__).resolve().parents[4] / 'tools' / 'browser'
    places = [own / 'chrome-headless-shell.exe', own / 'chrome-headless-shell']
    for base in filter(None, (os.environ.get(k) for k in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'))):
        places += [Path(base) / 'Google/Chrome/Application/chrome.exe', Path(base) / 'Microsoft/Edge/Application/msedge.exe']
    places += [Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')]
    found = next((p for p in places if p.exists()), None) or next(filter(None, map(shutil.which, ('google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'))), None)
    if not found: sys.exit('No browser found: install Chrome or Edge.')
    return found
CHROME = find_chrome()
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('file'); p.add_argument('size'); p.add_argument('--margin', type=int, default=72)
p.add_argument('--top', type=int, default=0); p.add_argument('--bottom', type=int, default=0); p.add_argument('--min', type=int, default=28)
a = p.parse_args(); src = Path(a.file).resolve(); W, H = map(int, a.size.lower().split('x')); out = src.with_suffix('.png')
if src.suffix.lower() not in ('.html', '.htm'): sys.exit('FAIL give the .html file')
new = src.with_name(f'.new-{os.getpid()}.png')   # the old picture stays until the new one is ready
QA = '''<script>addEventListener('load',async()=>{await document.fonts.ready;const o=%s,R=[],seen=new Set();
for(const f of document.fonts)if(f.status==='error')R.push(['FAIL','font file did not load: '+f.family+' '+f.weight]);
const rgb=c=>{const m=(c.match(/[\\d.]+/g)||[0,0,0,0]).map(Number);return m.length<4?[...m,1]:m},lum=c=>{const v=c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const t=n.data.trim(),e=n.parentElement;if(!t||['SCRIPT','STYLE'].includes(e.tagName))continue;
const s=getComputedStyle(e),q=t.slice(0,28),r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),z=parseFloat(s.fontSize)*(e.ownerSVGElement?e.getScreenCTM().a:1),ar=/[\\u0600-\\u06ff]/.test(t);
if(s.display==='none'||s.visibility==='hidden'||!b.width)continue;
const bleed=e.closest('[data-bleed]');
if(!bleed){if(b.left<o.m-1||b.right>o.W-o.m+1||b.top<Math.max(o.m,o.t)-1||b.bottom>o.H-Math.max(o.m,o.b)+1)R.push(['FAIL','outside the safe area: "'+q+'" '+[b.left,b.top,b.right,b.bottom].map(Math.round)]);
if(z<o.min)R.push(['FAIL','too small ('+Math.round(z)+'px): "'+q+'"']);}
if(ar){if(s.direction!=='rtl')R.push(['FAIL','Arabic without dir=rtl: "'+q+'"']);if(!['normal','0px'].includes(s.letterSpacing))R.push(['FAIL','letter-spacing breaks Arabic: "'+q+'"']);if(s.fontStyle==='italic')R.push(['FAIL','slanted Arabic: "'+q+'"']);if(/\\u0640{2,}/.test(t))R.push(['WARN','long tatweel: "'+q+'"']);
const c=rgb(s.color);if(c[3]<1)R.push(['WARN','transparent Arabic text can show the joins, use a solid colour: "'+q+'"']);}
if(!document.fonts.check(s.fontWeight+' 40px '+s.fontFamily.split(',')[0],t))R.push(['WARN','first font is not loaded for: "'+q+'"']);
let g=e,bg=null;while(g){if(g.dataset&&g.dataset.bg){bg=rgb(g.dataset.bg);break}const c=rgb(getComputedStyle(g).backgroundColor);if(c[3]===1){bg=c;break}g=g.parentElement}
if(bg&&!bleed){const x=lum(rgb(e.ownerSVGElement?s.fill:s.color)),y=lum(bg),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),need=z>=48?3:4.5;if(k<need)R.push(['FAIL','contrast '+k.toFixed(1)+' under '+need+': "'+q+'"'])}
if(!bleed)seen.add(Math.round(z))}
if(seen.size>4)R.push(['WARN',seen.size+' text sizes, four is plenty: '+[...seen].sort((x,y)=>y-x)]);
const d=document.documentElement;if(d.scrollWidth>o.W||d.scrollHeight>o.H)R.push(['FAIL','content is larger than the canvas, in rtl this shifts the picture; put overflow:hidden on a wrapper: '+d.scrollWidth+'x'+d.scrollHeight]);
const x=document.createElement('pre');x.id='qa-out';x.textContent=JSON.stringify(R);document.body.append(x)})</script>''' % json.dumps(dict(W=W, H=H, m=a.margin, t=a.top, b=a.bottom, min=a.min))
def chrome(url, *extra):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        return subprocess.run([str(CHROME), '--headless', f'--user-data-dir={prof}', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', '--host-resolver-rules=MAP * ~NOTFOUND',   # no internet: fonts and pictures must be local files
            
            '--disable-gpu', f'--window-size={W},{H}', '--virtual-time-budget=4000', *extra, url], capture_output=True, timeout=120).stdout.decode('utf-8', 'replace')
chrome(src.as_uri(), f'--screenshot={new}')
if not new.exists(): sys.exit('FAIL no picture was written')
os.replace(new, out)
tmp = src.with_name(f'.qa-{os.getpid()}.html')
try:
    tmp.write_text(src.read_text(encoding='utf-8') + QA, encoding='utf-8'); dom = chrome(tmp.as_uri(), '--dump-dom')
finally: tmp.unlink(missing_ok=True)
m = re.search(r'<pre id="qa-out">(.*?)</pre>', dom, re.S); notes = json.loads(html.unescape(m[1])) if m else [['FAIL', 'the check did not run']]
im = Image.open(out).convert('RGB')
if im.size != (W, H): notes.append(['FAIL', f'size is {im.size}, asked {W}x{H}'])
g = ImageOps.grayscale(im).filter(ImageFilter.GaussianBlur(W / 90)).point(lambda v: 30 if v < 85 else 140 if v < 170 else 245).convert('RGB')
cw = min(W, round(H * 3 / 4)); ch = min(H, round(W * 4 / 3)); crop = im.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2))
fit = lambda i, w: i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
parts = [fit(im, 375), fit(g, 375), fit(crop, 130)]; sheet = Image.new('RGB', (sum(i.width for i in parts) + 80, max(i.height for i in parts) + 40), '#8a8a8a'); x = 20
for i in parts: sheet.paste(i, (x, 20)); x += i.width + 20
sheet.save(out.with_suffix('.check.png'))
for k, t in notes: print(k, t)
print(out, im.size, f'{out.stat().st_size // 1024} KB'); sys.exit(any(k == 'FAIL' for k, _ in notes))
