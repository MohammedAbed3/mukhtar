// Visual references for the designers. Kept on this computer to look at, never published and never pasted into a design.
//   node tools/refs.mjs apps noon careem --country sa         promo pictures of apps (Apple's public search service; sa, ae, eg = Arabic)
//   node tools/refs.mjs posters "travel poster" --n 12         free posters (Wikimedia Commons, licence kept)
//   node tools/refs.mjs look https://site/page ...             a picture of a gallery page; stops where the site says no
//   node tools/refs.mjs sheet library/refs/inbox [--cols 5]    one contact sheet of a folder
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const DESK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), R = path.join(DESK, 'library', 'refs'), FF = [path.join(DESK, 'tools', 'ffmpeg', 'ffmpeg.exe'), 'ffmpeg'].find(f => f === 'ffmpeg' || fs.existsSync(f));
const argv = process.argv.slice(2), cmd = argv.shift(), opt = {}, args = []; for (let i = 0; i < argv.length; i++) argv[i].startsWith('--') ? opt[argv[i].slice(2)] = argv[++i] : args.push(argv[i]);
const UA = { headers: { 'User-Agent': 'design-reference-tool/1.0 (personal study)' } }, slug = s => s.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 50).toLowerCase();
const get = (u, ms = 25000) => fetch(u, { ...UA, signal: AbortSignal.timeout(ms) });
const save = async (u, f) => { if (fs.existsSync(f)) return true; try { const r = await get(u); if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return false; fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); return true; } catch { return false; } };
const log = (f, rows) => { const old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; fs.writeFileSync(f, JSON.stringify([...old.filter(o => !rows.some(r => r.file === o.file)), ...rows], null, 1)); };
function sheet(files, out, cols = 6, w = 300, h = 530) {
  const inp = files.flatMap(f => ['-i', f]), n = files.length, c = Math.min(cols, n), f = files.map((_, i) => `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w + 12}:${h + 12}:(ow-iw)/2:(oh-ih)/2:0x808080,setsar=1,format=rgb24[v${i}]`).join(';');
  const grid = n === 1 ? '[v0]null' : files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:fill=0x808080:layout=${files.map((_, i) => `${(i % c) * (w + 12)}_${Math.floor(i / c) * (h + 12)}`).join('|')}`;
  execFileSync(FF, ['-y', '-loglevel', 'error', ...inp, '-filter_complex', `${f};${grid}`, '-frames:v', '1', '-update', '1', '-q:v', '3', out]); console.log(out);
}
if (cmd === 'apps') {
  const country = opt.country || 'sa', n = +(opt.n || 4), rows = [], first = [];
  await Promise.all(args.map(async term => { try {
    const j = await (await get(`https://itunes.apple.com/search?${new URLSearchParams({ term, country, entity: 'software', limit: 1, lang: /^(sa|ae|eg|jo|kw|qa)$/.test(country) ? 'ar_sa' : 'en_us' })}`)).json(), a = j.results?.[0]; if (!a) return console.log('not found:', term);
    const dir = path.join(R, 'apps', `${slug(term)}-${country}`); fs.mkdirSync(dir, { recursive: true });
    await Promise.all(a.screenshotUrls.slice(0, n).map(async (u, i) => { const f = path.join(dir, `${i + 1}.jpg`); if (await save(u.replace(/\/[^/]+$/, '/600x1300bb.jpg'), f)) { rows.push({ file: path.relative(R, f).replaceAll('\\', '/'), app: a.trackName, maker: a.sellerName, page: a.trackViewUrl, rights: 'belongs to its maker; look only' }); first.push(f); } }));
    console.log(term, '->', a.trackName, a.screenshotUrls.length); } catch (e) { console.log(term, e.message); } }));
  log(path.join(R, 'apps', 'index.json'), rows); if (first.length) sheet(first.sort().slice(0, 24), path.join(R, 'boards', `apps-${country}-${slug(args.join('-')).slice(0, 30)}.jpg`), +(opt.cols || 8));
} else if (cmd === 'posters') {
  const q = new URLSearchParams({ action: 'query', generator: 'search', gsrnamespace: 6, gsrsearch: `${args.join(' ')} filetype:bitmap`, gsrlimit: 40, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: 960, format: 'json' });
  let j; for (let k = 0; k < 4; k++) { j = await (await get('https://commons.wikimedia.org/w/api.php?' + q)).json(); if (!j.error) break; console.log('archive busy, trying again'); await new Promise(r => setTimeout(r, 6000)); } if (j.error) { console.log('archive busy, try later:', j.error.code); process.exit(2); }
  const rows = [], dir = path.join(R, 'posters', slug(args.join(' '))); fs.mkdirSync(dir, { recursive: true });
  const ok = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => { const i = p.imageinfo?.[0]; return i && i.width > 700 && /public domain|cc0|cc.by|^pd/i.test(i.extmetadata?.LicenseShortName?.value || ''); }).slice(0, +(opt.n || 12));
  for (const p of ok) { const i = p.imageinfo[0], m = i.extmetadata, f = path.join(dir, slug(p.title.replace(/^File:|\.\w+$/g, '')) + '.jpg'); if (await save(i.thumburl, f)) rows.push({ file: path.relative(R, f).replaceAll('\\', '/'), title: p.title, by: (m.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 80), licence: m.LicenseShortName.value, page: i.descriptionurl }); }
  log(path.join(R, 'posters', 'index.json'), rows); console.log(rows.length, 'saved'); if (rows.length) sheet(rows.map(r => path.join(R, r.file)), path.join(R, 'boards', `posters-${slug(args.join(' '))}.jpg`), +(opt.cols || 6), 300, 420);
} else if (cmd === 'look') {
  const { chromium } = createRequire(path.join(process.env.USERPROFILE || process.env.HOME, 'x.js'))('playwright-core'), b = await chromium.launch({ channel: 'chrome' }), os = (await import('node:os')).tmpdir(), N = (await import('node:crypto')).randomUUID().slice(0, 4);
  await Promise.all(args.map(async (u, k) => { const h = new URL(u); let txt = ''; try { const r = await get(new URL('/robots.txt', u), 12000); txt = r.ok ? await r.text() : ''; } catch {}
    const rule = []; let who = false, open = false; for (const l of txt.split(/\r?\n/)) { const m = l.match(/^\s*(user-agent|disallow)\s*:\s*(\S*)/i); if (!m) continue; if (/user/i.test(m[1])) { if (!open) who = false; open = true; who ||= m[2] === '*' || /claude|anthropic/i.test(m[2]); } else { open = false; if (who && m[2]) rule.push(m[2]); } }
    if (rule.some(r => new RegExp('^' + r.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).test(h.pathname + h.search))) return console.log('the site does not want programs here:', u);
    const p = await b.newPage({ viewport: { width: 1300, height: 1300 } }); try { const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 35000 }); if (r.status() !== 200) return console.log('closed', r.status(), u); await p.waitForTimeout(3000); for (let i = 0; i < 3; i++) { const f = path.join(os, `look-${N}-${k}-${i}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 75 }); console.log(f); await p.mouse.wheel(0, 1250); await p.waitForTimeout(1800); } } catch (e) { console.log(u, e.message.split('\n')[0]); } })); await b.close();
} else if (cmd === 'sheet') {
  const d = path.resolve(args[0]), l = fs.readdirSync(d, { recursive: true }).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).slice(0, 24).map(f => path.join(d, f)); l.length ? sheet(l, path.join(R, 'boards', `sheet-${slug(path.basename(d))}.jpg`), +(opt.cols || 6), 300, 420) : console.log('empty:', d);
} else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 5).join('\n'));
