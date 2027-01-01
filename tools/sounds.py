"""Real sounds for videos: a CC0 library, measured, with a memory of what each video used.
python sounds.py index                                   measure everything in library/sounds/raw -> library/sounds/index.json
python sounds.py find click --feel warm,dry --project myshop [-n 8] [--max 0.4] [--words wood]
python sounds.py music --feel calm [--bpm 90-120] [--words lofi] --project myshop
python sounds.py beats <music id> [--from 12 --len 30]   beat times, to put cuts on the music
python sounds.py mix sound.ar.json --out public/mix.ar.wav    check + mix (add --final to remember the sounds as used)
python sounds.py credits sound.ar.json                   where every sound came from, with its licence
Roles: any click type transition impact appear success error notify paper object data ambience riser stinger other music, or a kit category (pops, whooshes, shimmers, logo-stings, cinematic-hits ...)
Feel: dark warm bright | soft sharp | dry tail | tonal noisy | tiny short long      music: calm steady driving, dark warm bright"""
import argparse, hashlib, json, os, re, subprocess, sys, time
import numpy as np
T = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.join(os.path.dirname(T), 'library', 'sounds'); RAW = os.path.join(LIB, 'raw'); IDX = os.path.join(LIB, 'index.json'); USED = os.path.join(LIB, 'used.json')
os.environ['PATH'] = os.path.join(T, 'ffmpeg') + os.pathsep + os.environ['PATH']; R = 48000
def load(p, ch=1, ss=0.0, t=None):
    r = subprocess.run(['ffmpeg', '-v', 'error', *(['-ss', str(ss)] if ss else []), '-i', p, *(['-t', str(t)] if t else []), '-ar', str(R), '-ac', str(ch), '-f', 'f32le', '-'], capture_output=True)
    x = np.frombuffer(r.stdout, np.float32).astype(np.float64); return x.reshape(-1, ch) if ch > 1 else x
def read(p, d): return json.load(open(p, encoding='utf8')) if os.path.exists(p) else d
ROLES = [('music', r'^music\b'), ('riser', r'riser|swell|reverse|downlift'), ('type', r'keyboard|typing|keypress|key[-_ ]?\d|calculator'), ('error', r'error|wrong|denied|fail|buzz|alert'), ('success', r'success|confirm|complet|check-mark|win|level.?up|correct'), ('notify', r'notif|bell|chime|glass_0|bong|question|ding|message'),
  ('stinger', r'stinger|jingle|fanfare'), ('paper', r'paper|page|book|pencil|card|map'), ('transition', r'whoosh|woosh|swish|swoosh|slide|sweep|swing|\bfan\b'), ('impact', r'impact|thud|hit|punch|slam|stamp|stomp|bass|boom'), ('click', r'click|tap|select|switch|toggle|tick|button|rollover|hover|clasp|shutter|camera|press|release'),
  ('appear', r'pop|pluck|appear|open|close|maxim|minim|drop|bubble|scroll|modal|panel|expand|collapse'), ('ambience', r'ambien|room|hvac|rain|wind|loop'), ('object', r'coin|door|glass|wood|metal|cloth|leather|water|chip|dice|bottle|latch|creak|belt|knife|object|clock|foley')]
BAD = r'monster|creature|zombie|gun|shot|scream|sword|explo|burp|voice|death|dead|laser|spell|magic|grunt|blood|splat|slurp|hurt|battle|weapon|dragon|ogre|slime'
KIT = {'whooshes': 'transition', 'swishes-and-zips': 'transition', 'swipes': 'transition', 'bounce-spin-zoom': 'transition', 'reverse-whooshes': 'riser', 'risers-and-fallers': 'riser', 'impacts': 'impact', 'cinematic-hits': 'impact', 'booms-and-bass': 'impact', 'pops': 'appear', 'appear-and-vanish': 'appear', 'shape-changes': 'appear',
  'interface': 'click', 'keyboard': 'type', 'writing-and-drawing': 'paper', 'notifications': 'notify', 'tones': 'notify', 'shimmers': 'success', 'logo-stings': 'stinger', 'celebration': 'success', 'data': 'data', 'digital': 'data', 'time': 'object', 'money': 'object', 'phone': 'notify', 'mechanical': 'object', 'foley': 'object', 'everyday-props': 'object'}   # SFX Kit by Wyzowl: made for ads
def env(x, n): k = len(x) // n; return np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) if k else np.array([np.sqrt((x ** 2).mean())])
def measure(p, music):
    x = load(p, t=90 if music else 12)
    if len(x) < 200 or np.abs(x).max() < 1e-3: return None
    e = env(x, 96); on = np.nonzero(e > e.max() * 0.03)[0]; a, b = on[0] * 96, min(len(x), (on[-1] + 1) * 96); y = x[a:b]; e = env(y, 96)
    N = min(len(y), 1 << 17); Y = np.abs(np.fft.rfft(y[:N] * np.hanning(N))) ** 2 + 1e-12; q = np.fft.rfftfreq(N, 1 / R); m = (q > 40) & (q < 16000); Y, q = Y[m], q[m]
    cen = float(np.exp((np.log(q) * Y).sum() / Y.sum())); k = np.array_split(Y, 200); k = np.array([i.mean() for i in k if len(i)]); flat = float(np.exp(np.log(k).mean()) / k.mean()); hit = int(e.argmax())
    o = {'start': round(a / R, 3), 'dur': round(len(y) / R, 3), 'hit': round(hit * 96 / R, 3), 'hz': round(cen), 'noise': round(flat, 3), 'peak': round(float(20 * np.log10(np.abs(y).max())), 1), 'rms': round(float(20 * np.log10(env(y, 2400).max() + 1e-9)), 1), 'hash': hashlib.md5((y[:R * 5] / np.abs(y).max() * 99).astype(np.int8).tobytes()).hexdigest()}
    if not music:
        tail = (np.nonzero(e > e.max() * 0.1)[0][-1] - hit) * 96 / R
        o['feel'] = ['dark' if cen < 500 else 'warm' if cen < 1600 else 'bright', 'sharp' if hit * 96 / R < 0.012 else 'soft', 'tail' if tail > 0.35 else 'dry', 'noisy' if flat > 0.06 else 'tonal', 'tiny' if o['dur'] < 0.15 else 'short' if o['dur'] < 0.9 else 'long']
    else:
        f = np.maximum(0, np.diff(np.log(env(x, 480) + 1e-4))); f -= f.mean(); ac = np.correlate(f, f, 'full')[len(f) - 1:]; lag = np.arange(len(ac)); ok = (lag >= 34) & (lag <= 86)   # 70-176 bpm
        w = ac * np.exp(-0.5 * (np.log2(6000 / np.maximum(lag, 1) / 112) / 0.7) ** 2); L = int(lag[ok][w[ok].argmax()]); o['bpm'] = round(6000 / L); o['beat'] = round(float(ac[L] / ac[0]), 2)
        o['full'] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout or 0), 1)
        on = float((f > f.std() * 2).mean()); o['feel'] = ['calm' if o['beat'] < 0.12 or on < 0.02 else 'driving' if o['bpm'] >= 112 and o['beat'] > 0.25 else 'steady', 'dark' if cen < 350 else 'warm' if cen < 900 else 'bright']
    return o
def index():
    old = {(s['file'], s['size']): s for s in read(IDX, [])}; out, seen, t0 = [], set(), time.time(); av = {s['file']: s for s in read(f'{RAW}/ave/catalog.json', {'sounds': []})['sounds']}; kit = {s['id']: s for s in read(f'{RAW}/kit/sounds.json', {'sounds': []})['sounds']}
    for root, _, fs in os.walk(RAW):
        src = read(f'{root}/source.json', None)
        for f in sorted(fs):
            if not f.lower().endswith(('.wav', '.ogg', '.mp3', '.flac')): continue
            p = os.path.join(root, f); rel = os.path.relpath(p, RAW).replace('\\', '/'); size = os.path.getsize(p); music = '/music/' in '/' + rel
            if rel.startswith('kit/'):
                c = kit.get(f[:-4]); m = old.get((rel, size)) or c and measure(p, False)
                if c and m: out.append({**m, 'id': c['id'], 'role': 'error' if re.search('error|failure|denied', c['id']) else 'success' if 'success' in c['id'] else KIT.get(c['category'], 'other'), 'file': rel, 'size': size, 'start': 0, 'dur': c['duration'], 'hit': c['sync']['at'], 'meets': c['sync']['meets'], 'cat': c['category'], 'use': c['use_for'], 'avoid': c['avoid_for'], 'fits': c.get('fits_seconds'), 'rate': c['adapt']['rate'], 'under': c['under_voiceover_db'], 'source': 'https://github.com/wyzowl/sfx-kit', 'by': 'SFX Kit by Wyzowl', 'made': 'kit', 'licence': 'CC0'})
                continue
            if re.search(BAD, rel, re.I) and not music: continue
            s = old.get((rel, size))
            if not s:
                try: s = measure(p, music)
                except Exception as e: print('skip', rel, e); continue
                if not s or (not music and s['dur'] > 11): continue
                c = av.get(rel[4:]) if rel.startswith('ave/') else None; stem = os.path.splitext(f)[0]; pack = os.path.basename(root) if not c else ''
                role = 'music' if music else next((r for r, k in ROLES[1:] if re.search(k, stem, re.I)), None) or next((r for r, k in ROLES[1:] if re.search(k, pack, re.I)), 'other')
                s = {'id': c['id'] if c else re.sub(r'[^a-z0-9]+', '-', f'{pack[:18]}-{stem[-44:]}'.lower()).strip('-'), 'role': role, 'file': rel, 'size': size, **s, 'source': c['source_url'] if c else src and src['page'], 'by': c['origin'] if c else src and f"{src['title']}, {src['author']}", 'made': 'synth' if c and 'generated' in c['source_url'] else 'real', 'licence': 'CC0'}
            stem = os.path.splitext(f)[0]; twin = (s['by'], round(s['full'] * 2)) if music else s['hash']   # the same track as mp3 and ogg counts once
            name = s['id'] if rel.startswith('ave/') else stem; s['role'] = 'music' if music else next((r for r, k in ROLES[1:] if re.search(k, name, re.I)), None) or next((r for r, k in ROLES[1:] if re.search(k, os.path.basename(root), re.I)), 'other')
            if twin in seen or not s['source']: continue
            seen.add(twin); out.append(s)
    n = {}
    for s in out: n[s['id']] = n.get(s['id'], 0) + 1; s['id'] += f"-{n[s['id']]}" if n[s['id']] > 1 else ''
    json.dump(out, open(IDX, 'w', encoding='utf8'), ensure_ascii=False, indent=0); from collections import Counter; print(len(out), 'sounds', dict(Counter(s['role'] for s in out)), f'{time.time() - t0:.0f}s')
def recent(project):
    """sound -> where it was used: other projects' last 6 videos are 'taken', this project's own are its signature."""
    other, own = {}, {}
    vids = list(read(USED, {}).items())
    for v, d in vids:
        if d['project'] == project: [own.setdefault(i, []).append(v) for i in d['ids']]
    for v, d in [x for x in vids if x[1]['project'] != project][-6:]: [other.setdefault(i, v) for i in d['ids']]
    return other, own
def find(role, z):
    L = [s for s in read(IDX, []) if s['role'] == role or s.get('cat') == role or role == 'any' and s['role'] != 'music']; other, own = recent(z.project); feel = [f for f in (z.feel or '').split(',') if f]; words = [w for w in (z.words or '').split(',') if w]
    if z.max: L = [s for s in L if s['dur'] <= z.max]
    if words: L = [s for s in L if any(re.search(w, ' '.join([s['id'], str(s['by']), *s.get('use', [])]), re.I) for w in words)]
    if z.bpm: a, b = map(int, z.bpm.split('-')); L = [s for s in L if a <= s['bpm'] <= b]
    L = [s for s in L if s['made'] == 'kit' or s['id'] not in other]; rng = np.random.default_rng(int(hashlib.md5(f"{z.project}{role}{z.feel}{len(read(USED, {}))}".encode()).hexdigest()[:8], 16))
    L.sort(key=lambda s: (s['made'] != 'kit', -sum(f in s['feel'] for f in feel), s['made'] == 'synth', rng.random())); packs, out = {}, []   # mix of packs, different order per project and video
    for s in L:
        k = s.get('cat') or s['file'].rsplit('/', 1)[0]
        if packs.get(k, 0) < max(2, z.n // 3): packs[k] = packs.get(k, 0) + 1; out.append(s)
    out += [s for s in L if s not in out][:max(0, z.n - len(out))]
    for s in out[:z.n]: print(f"{s['id']:<52} {s['dur']:>6.2f}s {'bpm ' + str(s['bpm']) + ' ' if 'bpm' in s else 'hit ' + str(s['hit']) + ' '}{','.join(s['feel'])} {s['hz']}Hz {s['made']}{'  [used by this project: ' + str(len(own[s['id']])) + ']' if s['id'] in own else ''}  | {'; '.join(s['use'])[:90] + ' | NOT: ' + '; '.join(s['avoid'])[:60] if s['made'] == 'kit' else str(s['by'])[:50]}")
    print(f'{min(len(out), z.n)} of {len(L)} free; {len(other)} sounds held back (used lately by other projects)')
def beats(i, a, n):
    s = next(s for s in read(IDX, []) if s['id'] == i); x = load(f"{RAW}/{s['file']}", ss=a, t=n); f = np.maximum(0, np.diff(np.log(env(x, 480) + 1e-4))); L = 6000 / s['bpm']; ph = max(range(int(L)), key=lambda p: f[(p + np.arange(int((len(f) - p) / L)) * L).astype(int)].sum())
    print(s['bpm'], 'bpm, clear beat' if s['beat'] > 0.2 else 'bpm, weak beat: trust your eye, not these', ' '.join(f'{(ph + k * L) / 100:.2f}' for k in range(int((len(f) - ph) / L))))
def floor_db(p):
    """Hiss of the recording itself: the quietest part of the whole file, in dB under its peak. About -45 and up is heard as a cheap microphone."""
    e = env(load(p), 240); return float(20 * np.log10(max(np.percentile(e, 5), 1e-6) / max(e.max(), 1e-6)))
def polish(x, e, role):
    """Recorded or dry sound -> designed effect: no rumble, no hiss, tight end, and a soft clean body under it (e['body'] in Hz, 0 = none)."""
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 9600))); q = np.fft.rfftfreq(m, 1 / R); lo = e.get('low', 45 if role == 'impact' else 110); hi = e.get('high', 11000)
    H = 1 / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 6) / np.sqrt(1 + (q / hi) ** 6); x = np.fft.irfft(np.fft.rfft(x, m, axis=0) * H[:, None], m, axis=0)[:n]
    v = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(480) / 480, 'same')); d = 20 * np.log10(v / max(v.max(), 1e-9) + 1e-9); g = 10 ** (np.minimum(0, (d + e.get('gate', 30)) * 1.5) / 20)   # expander: what is under -30 dB sinks away
    x = x * np.convolve(g, np.ones(240) / 240, 'same')[:, None]; f = e.get('body', 0)
    if f:
        k = int(R * e.get('body_len', .11)); t = np.arange(k) / R; ph = 2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t * 70))) / R; b = (np.sin(ph) + .18 * np.sin(2 * ph)) * np.exp(-t * 5 / (k / R)) * np.minimum(1, t / .002)
        h = int(np.abs(x).max(1).argmax()); h = max(0, h - 96); y = np.zeros((max(n, h + k), 2)); y[:n] = x; y[h:h + k] += (b * np.abs(x).max() * 10 ** (e.get('body_gain', -4) / 20))[:, None]; x = y
    return x
def check(C, S):
    W = []; ev = sorted(C.get('events', []), key=lambda e: e['t']); ids = [e['id'] for e in ev]; other, _ = recent(C.get('project')); L = C['length']
    for i in {*ids, *([C['music']['id']] if C.get('music') else [])}:
        if i not in S: sys.exit(f'unknown sound: {i} (python sounds.py find ...)')
        if i in other and S[i]['made'] != 'kit': W.append(f'{i} was just used in {other[i]}: pick another')
    for i in set(ids):
        if ids.count(i) > 4 and S[i]['role'] != 'type': W.append(f'{i} plays {ids.count(i)} times: rotate 2 or 3 relatives')
    airy = sorted({i for i in ids if S[i].get('cat') in ('whooshes', 'swipes', 'reverse-whooshes') or i in ('swish-hard', 'swish-medium', 'zip-in-hard', 'zip-out-hard')})
    if airy: W.append(f"{', '.join(airy)}: airy whooshes on transitions tire the ear. Use a round sound (pop-medium-bubble, tone-step, transform-grow) unless a cinematic video was asked for")
    tr = [e for e in ev if S[e['id']]['role'] in ('transition', 'riser')]
    if len(tr) > max(3, L / 2.5): W.append(f'{len(tr)} whooshes in {L}s: that is the AI-video sound. keep those on real moves and scene changes')
    if C.get('style', 'designed') == 'designed':
        for i in sorted(set(ids)):
            if S[i]['made'] != 'kit': W.append(f'{i} is not from the ad kit: raw recordings sound like a cheap microphone in an ad. Use SFX Kit unless asked otherwise')
        if C.get('space') in ('room', 'hall'): W.append('room echo on effects makes them sound recorded: use "space": "dry"')
    for a, b in zip(ev, ev[1:]):
        if b['t'] - a['t'] < 0.08 and not b.get('layer'): W.append(f"{a['id']} and {b['id']} land together at {b['t']}: mark one \"layer\": true or move it")
    if len(ev) > L * 1.6: W.append('too many effects: leave some actions silent')
    if not C.get('why'): W.append('no "why": one line on the sound idea of this video')
    return W
def place(buf, x, t, g, pan):
    i = int(round(t * R))
    if i < 0: x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0: a = (pan + 1) * np.pi / 4; buf[i:i + n, 0] += x[:n, 0] * g * np.cos(a) * 1.414; buf[i:i + n, 1] += x[:n, 1] * g * np.sin(a) * 1.414
def room(x, size):
    n = int(R * {'room': .35, 'hall': 1.3}[size]); rng = np.random.default_rng(5); h = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / n * 6.5)[:, None]; h[:int(R * .008)] = 0
    k = np.ones(24) / 24; h = np.stack([np.convolve(h[:, c], k, 'same') for c in (0, 1)], 1); h /= np.sqrt((h ** 2).sum(0)); m = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(h, m, axis=0), m, axis=0)[:len(x)]
def mix(path, out, final):
    C = json.load(open(path, encoding='utf8')); S = {s['id']: s for s in read(IDX, [])}; W = check(C, S); N = int(R * C['length']); fx, bed, v, wet = (np.zeros((N, 2)) for _ in range(4)); db = lambda d: 10 ** (d / 20); seen = {}; rng = np.random.default_rng(9)
    for e in C.get('events', []):
        s = S[e['id']]; x = load(f"{RAW}/{s['file']}", 2, s['start'], min(s['dur'], e.get('len', 99))); kit = s['made'] == 'kit'; raw = kit or C.get('style', 'designed') != 'designed' or e.get('raw')
        if not raw and s['role'] not in ('transition', 'riser', 'ambience', 'stinger') and s['made'] != 'synth' and not re.search(r'/(interface-sounds|ui-sounds)/', s['file']) and e['id'] not in seen:   # those two packs are made in a studio
            h = floor_db(f"{RAW}/{s['file']}")
            if h > -45 and s['dur'] > .1: W.append(f"{s['id']} may have audible hiss ({h:.0f} dB): prefer a cleaner one")
        k = seen[e['id']] = seen.get(e['id'], 0) + 1
        rate = e.get('rate', 1) * (1 if k == 1 or s.get('rate') == [1, 1] else 1 + rng.uniform(-.045, .045))   # a repeated sound is never the exact same sound
        if abs(rate - 1) > .002: q = np.arange(0, len(x) - 1, rate); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
        if not raw: x = polish(x, e, s['role'])
        f = 0 if kit and not e.get('len') else min(len(x), int(.02 * R)); x = x.copy(); x[len(x) - f:] *= np.linspace(1, 0, f)[:, None]; lead = s['hit'] / rate if e.get('align', 'hit' if kit or s['role'] in ('transition', 'riser', 'impact') else 'start') == 'hit' else 0
        # the kit is already level with itself and ends on silence
        g = db((0 if kit else -20 - s['rms']) + e.get('gain', 0)); place(fx, x, e['t'] - lead, g, e.get('pan', 0))
        if C.get('space') in ('room', 'hall'): place(wet, x, e['t'] - lead, g * db(e.get('send', -9)), e.get('pan', 0))
    if C.get('space') in ('room', 'hall'): fx += room(wet, C['space'])
    m = C.get('music')
    if m:
        s = S[m['id']]; a, b = m.get('in', 0), m.get('out', C['length']); x = load(f"{RAW}/{s['file']}", 2, m.get('from', 0), b - a); n = len(x); g = np.ones(n); fi, fo = int(m.get('fade_in', .05) * R), int(m.get('fade', .8) * R); g[:fi] *= np.linspace(0, 1, fi)[:n]; g[max(0, n - fo):] *= np.linspace(1, 0, fo)[-min(n, fo):]
        for h in m.get('holes', []): t = np.arange(n) / R + a; g *= 1 - np.clip(np.minimum((t - h[0]) / .06, (h[1] - t) / .12), 0, 1)   # real silence before the line that matters
        if n < (b - a) * R - 480: W.append(f'music ends {b - a - n / R:.1f}s early: choose another "from"')
        place(bed, x * g[:, None], a, db(-20 - s['rms'] + m.get('gain', -4)), 0)
    duck = np.ones(N)
    if C.get('voice'):
        x = load(C['voice'], 2); v[:min(N, len(x))] = x[:N]; r = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(4800) / 4800, 'same')); v *= db(-17) / max(1e-6, np.percentile(r[r > r.max() * .1], 80)); act = np.clip(r / r.max() * 8, 0, 1); duck = 1 - .62 * np.convolve(act, np.ones(7200) / 7200, 'same')
    tot = v + bed * duck[:, None] + fx * (1 - (1 - duck) * .4)[:, None]; tmp = out + '.tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', tmp], input=tot.astype(np.float32).tobytes(), check=True)
    lev = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr)[-1])
    goal = C.get('loudness', -15 if (m or C.get('voice')) else -20); g = float(np.clip(goal - lev(tmp), -14, 12))
    alone = not (m or C.get('voice'))
    if alone: g = min(g, -3 - 20 * np.log10(max(np.abs(tot).max(), 1e-6)))   # effects alone: as loud as they go without being squashed
    for k in range(1 if alone else 2):   # the limiter takes some level away: give part of it back once
        if k: g += float(np.clip(goal - lev(out), 0, 3))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:attack=2:release=60:level=false', '-c:a', 'pcm_s16le', out], check=True)
    os.remove(tmp)
    if lev(out) < -45: sys.exit(f'{out} came out silent: do not deliver it')
    print(out, f"{C['length']}s", f'{lev(out):.1f} LUFS', f"{len(C.get('events', []))} effects", 'music ' + m['id'] if m else 'no music'); [print('CHECK:', w) for w in W]
    if final: U = read(USED, {}); k = C.get('video') or os.path.abspath(path); U.pop(k, None); U[k] = {'project': C.get('project'), 'at': time.strftime('%Y-%m-%d'), 'ids': sorted({e['id'] for e in C.get('events', [])} | ({m['id']} if m else set()))}; json.dump(U, open(USED, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); ap = argparse.ArgumentParser(usage=__doc__); ap.add_argument('cmd'); ap.add_argument('arg', nargs='?'); ap.add_argument('--feel'); ap.add_argument('--words'); ap.add_argument('--project', default=''); ap.add_argument('--bpm'); ap.add_argument('--max', type=float); ap.add_argument('-n', type=int, default=8); ap.add_argument('--out', default='public/mix.wav'); ap.add_argument('--final', action='store_true'); ap.add_argument('--from', dest='a', type=float, default=0); ap.add_argument('--len', type=float, default=30); z = ap.parse_args()
    if z.cmd == 'index': index()
    elif z.cmd == 'find': find(z.arg, z)
    elif z.cmd == 'music': find('music', z)
    elif z.cmd == 'beats': beats(z.arg, z.a, z.len)
    elif z.cmd == 'mix': mix(z.arg, z.out, z.final)
    elif z.cmd == 'credits':
        C = json.load(open(z.arg, encoding='utf8')); S = {s['id']: s for s in read(IDX, [])}
        for i in dict.fromkeys([e['id'] for e in C.get('events', [])] + ([C['music']['id']] if C.get('music') else [])): print(f"{i} | {S[i]['by']} | {S[i]['licence']} | {S[i]['source']}")
