// Downloads the third-party skills listed in skills/sources.json, each from its own repository at a fixed commit.
// They are not part of this project: each keeps its own licence, saved beside it. Nothing that is downloaded is run.
// node tools/get-skills.mjs [role or skill name ...]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DESK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), want = process.argv.slice(2);
const list = JSON.parse(fs.readFileSync(path.join(DESK, 'skills', 'sources.json'), 'utf8')).filter(s => !want.length || want.includes(s.role) || want.includes(s.name));
const headers = { 'User-Agent': 'right-hand-setup' }, trees = new Map(), MAX = 2e6;
async function get(url) {
  for (let i = 0; ; i++) try {
    const r = await fetch(url, { headers, signal: AbortSignal.timeout(60000) }); if (r.ok) return r;
    if (r.status === 403 || r.status === 429) throw Object.assign(new Error('GitHub limit reached. Try again in an hour.'), { stop: true });
    throw new Error(`${r.status} ${url}`);
  } catch (e) { if (e.stop || i > 2) throw e; await new Promise(r => setTimeout(r, 2000)); }
}
const tree = s => { const k = `${s.repo}@${s.commit}`; if (!trees.has(k)) trees.set(k, get(`https://api.github.com/repos/${s.repo}/git/trees/${s.commit}?recursive=1`).then(r => r.json())); return trees.get(k); };
let ok = 0, bad = 0;
for (const s of list) {
  const dir = s.role === 'assistant' ? path.join(DESK, '.claude', 'skills', s.name) : path.join(DESK, 'skills', s.role, s.name);
  if (fs.existsSync(dir)) { console.log('kept      ', s.role, s.name); ok++; continue; }
  const part = `${dir}.part`;
  try {
    const t = await tree(s), files = t.tree.filter(f => f.type === 'blob' && f.size < MAX && f.path.startsWith(s.path + '/') && !/(^|\/)(evals|node_modules|\.git)\//.test(f.path.slice(s.path.length + 1)));
    if (!files.some(f => f.path === `${s.path}/SKILL.md`)) throw new Error('SKILL.md not found');
    const licence = t.tree.find(f => /^(licen[sc]e|copying)(\.\w+)?$/i.test(f.path)), jobs = files.map(f => [f.path, f.path.slice(s.path.length + 1)]);
    if (licence && !jobs.some(j => /^licen[sc]e/i.test(j[1]))) jobs.push([licence.path, 'LICENSE']);
    fs.rmSync(part, { recursive: true, force: true });
    for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map(async ([from, to]) => {
      const out = path.resolve(part, to); if (!out.startsWith(path.resolve(part) + path.sep)) throw new Error('bad path ' + to);
      const b = Buffer.from(await (await get(`https://raw.githubusercontent.com/${s.repo}/${s.commit}/${from.split('/').map(encodeURIComponent).join('/')}`)).arrayBuffer());
      fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, b);
    }));
    fs.writeFileSync(path.join(part, 'SOURCE.txt'), `https://github.com/${s.repo}/tree/${s.commit}/${s.path}\n`);
    fs.renameSync(part, dir); ok++; console.log('downloaded', s.role, s.name, licence || jobs.some(j => /licen[sc]e/i.test(j[1])) ? '' : '(no licence file found: check before sharing)');
  } catch (e) { bad++; fs.rmSync(part, { recursive: true, force: true }); console.log('FAILED    ', s.role, s.name, e.message); if (e.stop) break; }
}
console.log(`${ok} ready, ${bad} failed`); process.exit(bad ? 1 : 0);
