// The gallery: every finished file under work/, with the owner's verdict on it.
import fs from 'node:fs'; import path from 'node:path';
const KIND = { video: /\.(mp4|webm|mov)$/i, image: /\.(png|jpe?g|webp|gif)$/i, audio: /\.(mp3|wav|m4a|ogg)$/i, text: /\.(md|txt|srt|csv)$/i, page: /\.html$/i, doc: /\.(pdf|docx|pptx|xlsx)$/i };
const SKIP = /^(node_modules|public|src|tools|_s|bundle|stills|assets|\..*)$/i, NOT = /^(REVIEW|NOTES|README-dev|README)\.md$|\.check\.png$|(stills|sheet)\.jpg$|^\./i;
export const TYPES = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg',
  md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8', srt: 'text/plain; charset=utf-8', csv: 'text/plain; charset=utf-8', html: 'text/html; charset=utf-8', pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const kindOf = f => Object.keys(KIND).find(k => KIND[k].test(f));

export const store = file => ({
  read() { try { const d = JSON.parse(fs.readFileSync(file, 'utf8')); return { verdicts: d.verdicts || {}, chats: d.chats || {} }; } catch { return { verdicts: {}, chats: {} }; } },
  write(d) { fs.writeFileSync(file + '.new', JSON.stringify(d, null, 1)); fs.renameSync(file + '.new', file); },
});

/** work/<project>/<role>/...files, or work/_samples/<role>/...files. Newest first. */
export function list(work, db, roles = []) {
  const out = [], d = db.read();
  const walk = (dir, rel, depth) => { let l; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of l) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!SKIP.test(e.name) && depth < 7) walk(path.join(dir, e.name), r, depth + 1); continue; }
      const kind = kindOf(e.name); if (!e.isFile() || !kind || NOT.test(e.name) || !rel) continue;
      if (kind === 'page' && l.some(x => /\.(png|jpe?g|webp|pdf)$/i.test(x.name) && x.name.replace(/\.\w+$/, '') === e.name.slice(0, -5))) continue; // the source of a picture beside it
      let s; try { s = fs.statSync(path.join(dir, e.name)); } catch { continue; }
      const parts = r.split('/'), at = Math.round(s.mtimeMs), v = d.verdicts[r], same = v && v.mtime === at;
      out.push({ file: r, name: e.name, project: parts[0] === '_samples' ? '' : parts[0], sample: parts[0] === '_samples', role: roles.includes(parts[1]) ? parts[1] : '', kind, size: s.size, at, state: same ? v.verdict : 'new', again: !!v && !same, note: v?.note || '', chat: d.chats[r] || null });
    } };
  walk(work, '', 0);
  return out.sort((a, b) => b.at - a.at).slice(0, 600);
}

/** The real path of a file the page may show, or null. Links cannot lead out of work/. */
export function resolve(work, rel) {
  if (typeof rel !== 'string' || !rel || rel.length > 600 || /[\0:]|(^|[\\/])\.|^[\\/]/.test(rel) || !kindOf(rel)) return null;
  try { const root = fs.realpathSync.native(work), f = fs.realpathSync.native(path.join(work, rel)); return f.startsWith(root + path.sep) && fs.statSync(f).isFile() ? f : null; } catch { return null; }
}

export function judge(work, db, { file, verdict, note }) {
  const f = resolve(work, file); if (!f) throw new Error('الملف مش موجود');
  const d = db.read();
  if (verdict === 'new') delete d.verdicts[file];
  else if (['ok', 'fix'].includes(verdict)) d.verdicts[file] = { verdict, note: String(note || '').trim().slice(0, 2000), at: new Date().toISOString(), mtime: Math.round(fs.statSync(f).mtimeMs) };
  else throw new Error('bad verdict');
  db.write(d); return d.chats[file] || null;
}
/** Remembers which chat made a file, so "change it" goes back to the same conversation. */
export function made(work, db, files, chat) {
  if (!files.length) return; const d = db.read(); let n = 0;
  for (const f of files) { const r = path.relative(work, f).replaceAll('\\', '/'); if (d.chats[r] !== chat) { d.chats[r] = chat; n++; } }
  if (n) db.write(d);
}

/** Sends a file; video and audio need parts of it (Range). */
export function sendFile(req, res, f) {
  const size = fs.statSync(f).size, type = TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', h = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'Cross-Origin-Resource-Policy': 'same-origin' };
  if (type.startsWith('text/html')) Object.assign(h, { 'X-Frame-Options': 'SAMEORIGIN', 'Content-Security-Policy': "sandbox; default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; frame-ancestors 'self'" }); // pages made by agents may not run code or reach this server
  else if (!/pdf/.test(type)) h['Content-Security-Policy'] = "default-src 'none'; media-src 'self'; img-src 'self'; style-src 'unsafe-inline'; sandbox";
  if (/officedocument/.test(type)) h['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(path.basename(f))}`;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let a = 0, b = size - 1, code = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(+m[2], b); } else a = Math.max(0, size - +m[2]);
    if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    code = 206; h['Content-Range'] = `bytes ${a}-${b}/${size}`;
  }
  res.writeHead(code, { ...h, 'Content-Length': size ? b - a + 1 : 0 }); if (!size) return res.end();
  const s = fs.createReadStream(f, { start: a, end: b }); s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); s.pipe(res);
}
