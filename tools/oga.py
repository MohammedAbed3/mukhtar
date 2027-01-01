"""Downloads CC0 sound packs from OpenGameArt. Only pages whose ONLY licence is CC0, only audio files, nothing is run.
python oga.py <out dir> <slug> [<slug> ...]      python oga.py --find "<words>" [music|sfx]"""
import html, io, json, os, re, subprocess, sys, zipfile
B = 'https://opengameart.org'; AUD = ('.wav', '.ogg', '.mp3', '.flac')
def get(u, t=60):
    r = subprocess.run(['curl', '-sSfgL', '-m', str(t), '--max-filesize', '60000000', u], capture_output=True); return b'' if r.returncode else r.stdout   # a cut download counts as none
def page(slug):
    h = get(f'{B}/content/{slug}').decode('utf8', 'replace'); lic = {x.strip() for x in re.findall(r"license-name'>([^<]+)<", h)}
    t = html.unescape((re.search(r'<title>(.*?)\s*\|', h, re.S) or [0, slug])[1]); au = re.search(r'field-name-author-submitter.*?<a [^>]*>([^<]+)<', h, re.S)
    note = re.search(r'field-name-field-art-attribution.*?field-item even">(.*?)</div>', h, re.S)
    return {'slug': slug, 'title': t, 'author': html.unescape(au[1]) if au else '', 'licence': sorted(lic), 'notice': re.sub('<[^>]+>', ' ', html.unescape(note[1])).strip()[:300] if note else '', 'files': sorted({html.unescape(x) for x in re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+)"', h) if x.lower().endswith(AUD + ('.zip',))})}
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == '--find':
        ty = {'music': 12, 'sfx': 13}[a[2] if len(a) > 2 else 'sfx']; h = get(f'{B}/art-search-advanced?keys={a[1].replace(" ", "+")}&field_art_type_tid%5B%5D={ty}&field_art_licenses_tid%5B%5D=4&sort_by=count&sort_order=DESC&items_per_page=48').decode('utf8', 'replace')
        print(' '.join(dict.fromkeys(x for x in re.findall(r'href="/content/([^"#]+)"', h) if x not in ('faq', 'art-submission-guidelines')))); sys.exit()
    for slug in a[1:]:
        if not re.search(r'[a-z0-9]', slug): print('SKIP bad name', slug); continue
        d = os.path.join(a[0], re.sub(r'[^\w-]', '', slug)[:60])
        if os.path.exists(d + '/source.json'): continue
        p = page(slug)
        if p['licence'] != ['CC0'] or re.search(r'credit|attribut|not make|fiverr|suno|udio\b', p['notice'], re.I) and not re.search(r'not mandatory|optional|not (needed|required|necessary)', p['notice'], re.I): print('SKIP', slug, p['licence'], p['notice'][:80]); continue
        os.makedirs(d, exist_ok=True); n = 0
        for u in p['files']:
            b = get(u, 240); nm = os.path.basename(u)
            if u.lower().endswith('.zip'):
                try: z = zipfile.ZipFile(io.BytesIO(b))
                except Exception: print('bad zip', u); continue
                if len(z.infolist()) > 3000 or sum(i.file_size for i in z.infolist()) > 500e6: print('SKIP archive too big when opened', u); continue
                for i in z.infolist():
                    base = re.sub(r'[^\w.-]+', '_', i.filename.replace('\\', '/').strip('/'))[-80:]; base = f'{n:03d}_{base}' if os.path.exists(os.path.join(d, base)) else base
                    if base.lower().endswith(AUD) and '__MACOSX' not in i.filename and i.file_size < 60e6: open(os.path.join(d, base), 'wb').write(z.read(i)); n += 1
            elif b: open(os.path.join(d, re.sub(r'[^\w.-]+', '_', nm)[-90:]), 'wb').write(b); n += 1
        json.dump({**p, 'page': f'{B}/content/{slug}'}, open(d + '/source.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('OK' if n else 'NO AUDIO (only .zip and plain audio are opened)', slug, n, 'files')
