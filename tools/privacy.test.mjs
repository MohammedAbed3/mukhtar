// Fails if a file that git would publish holds a key, a personal path, an e-mail address or one of your own project names.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DESK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), read = f => { try { return fs.readFileSync(path.join(DESK, f), 'utf8'); } catch { return ''; } };
let files; try { files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: DESK, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean); } catch { console.log('privacy: skipped, not a git folder'); process.exit(0); }
const RULES = [['a key', /AIza[\w-]{30}|\bsk-[A-Za-z0-9_-]{20}|\bgh[opsu]_[A-Za-z0-9]{20}|github_pat_\w{20}|BEGIN [A-Z ]*PRIVATE KEY/], ['a personal folder', /[A-Z]:[\\/]+Users[\\/]+(?!<|you\b|name\b)[\w.-]+|\/(home|Users)\/(?!<|you\b|name\b)[a-z][\w.-]+\//], ['an e-mail address', /[\w.+-]+@(?!example\.|users\.noreply\.)[\w-]+\.(com|net|org|ps|io|dev)\b/i]];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rows = read('PROJECTS.md').split('\n').filter(l => /^\|(?!\s*:?-)/.test(l)).slice(1).map(l => l.split('|').map(c => c.trim()));
const names = rows.flatMap(r => [r[1]?.split(' (')[0], ...(r[2]?.match(/`([^`]+)`/g) || []).map(x => x.slice(1, -1))]).filter(n => n && n.length > 2 && !/^(المشروع|project)$/i.test(n));
if (names.length) RULES.push(['one of your projects', new RegExp(names.map(esc).join('|'), 'i')]);
// Books and other people's skills hold public addresses and sample paths of their own; keys and your project names are still looked for.
const foreign = f => /^library\/|^skills\/coding\//.test(f);
let bad = 0;
for (const f of files) { if (/package-lock\.json$|vendor\//.test(f) || /\.(png|jpe?g|webp|mp4|wav|woff2)$/i.test(f)) continue; const t = read(f); for (const [what, re] of RULES) { if (foreign(f) && /e-mail|personal folder/.test(what)) continue; const m = t.match(re); if (m) { bad++; console.log(`${f}:${t.slice(0, m.index).split('\n').length} holds ${what}`); } } }
console.log(bad ? `privacy: ${bad} problem(s)` : `privacy ok, ${files.length} files`); process.exit(bad ? 1 : 0);
