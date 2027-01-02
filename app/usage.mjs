// How much of the Claude plan each project and team member used. Read from the records Claude Code keeps on this computer
// (numbers only, no text is kept). Nothing is sent anywhere.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const ROOT = path.join(os.homedir(), '.claude', 'projects'), DAYS = 30;
// Relative weight of a model and of each kind of token, like the public price list: output costs 5 times input, reading the cache a tenth.
const MODEL = [[/fable|mythos/i, 10], [/opus/i, 5], [/sonnet/i, 3], [/haiku/i, 1]];
const weight = (model, u) => { const c = u.cache_creation || {}, h = c.ephemeral_1h_input_tokens || 0, all = u.cache_creation_input_tokens || 0;
  return ((u.input_tokens || 0) + h * 2 + Math.max(0, all - h) * 1.25 + (u.cache_read_input_tokens || 0) * .1 + (u.output_tokens || 0) * 5) * (MODEL.find(m => m[0].test(model))?.[1] || 3) / 1e6; };
const files = new Map(); // file -> { size, mtime, ids: Map(message id -> row) }
const encode = d => d.replace(/[^A-Za-z0-9]/g, '-').toLowerCase();

/** The name of the folder a conversation was opened in (the work may have moved into folders below it). */
function home(folder, cwd) { for (let d = cwd; d; ) { if (encode(d) === folder) return d === os.homedir() ? '*home' : path.basename(d); const up = path.dirname(d); if (up === d) return ''; d = up; } return ''; }

async function parse(f) {
  const ids = new Map(); let rest = '', cwd = '';
  for await (const chunk of fs.createReadStream(f, { encoding: 'utf8', highWaterMark: 1 << 20 })) {
    const lines = (rest + chunk).split('\n'); rest = lines.pop();
    for (const l of lines) take(l);
  }
  take(rest); return { ids, cwd };
  function take(l) {
    if (!l.includes('"type":"assistant"') || !l.includes('"usage"')) return;
    let d; try { d = JSON.parse(l); } catch { return; } const m = d.message, u = m?.usage; if (d.type !== 'assistant' || !u || !m.id || m.model === '<synthetic>') return;
    cwd ||= d.cwd || ''; ids.set(m.id, { day: new Date(d.timestamp).toLocaleDateString('sv'), model: m.model || '', w: weight(m.model || '', u), out: u.output_tokens || 0 });
  }
}
function find(dir, depth, out) { let l; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of l) { const p = path.join(dir, e.name); if (e.isDirectory()) { if (depth < 4) find(p, depth + 1, out); } else if (e.name.endsWith('.jsonl')) out.push(p); } return out; }

let run = null, last = null;
/** places = [{name, dirs}], chats = the desk's chats {id: {agent, project}}, desk = its own folder. */
export function usage(opts) {
  if (last && Date.now() - last.at < 3 * 60000) return Promise.resolve(last);
  return run ??= scan(opts).then(r => last = r).finally(() => { run = null; });
}
async function scan({ places, chats, desk }) {
  const from = Date.now() - DAYS * 864e5, list = [];
  for (const f of find(ROOT, 0, [])) { let s; try { s = fs.statSync(f); } catch { continue; } if (s.mtimeMs < from) continue; list.push(f);
    const old = files.get(f); if (old && old.size === s.size && old.mtime === s.mtimeMs) continue;
    try { files.set(f, { size: s.size, mtime: s.mtimeMs, ...await parse(f) }); } catch {} }
  for (const f of files.keys()) if (!list.includes(f)) files.delete(f);
  const known = [...places.flatMap(p => p.dirs.map(d => [encode(d), p.name])), [encode(desk), '*desk']].sort((a, b) => b[0].length - a[0].length);
  const first = new Date(from).toLocaleDateString('sv'), seen = new Set(), rows = [];
  for (const f of list.sort()) {
    const parts = path.relative(ROOT, f).split(path.sep), folder = parts[0].toLowerCase(), sub = parts.includes('subagents'), session = (sub ? parts[1] : parts.at(-1).replace('.jsonl', '')), chat = chats[session];
    let agent = ''; if (sub) { try { agent = JSON.parse(fs.readFileSync(f.replace(/\.jsonl$/, '.meta.json'), 'utf8')).agentType || ''; } catch {} agent ||= 'agent'; }
    const hit = known.find(([k]) => folder === k || folder.startsWith(k + '-')), own = hit?.[1] === '*desk', data = files.get(f); if (!data) continue;
    const project = own ? chat?.project || '*desk' : hit?.[1] || home(folder, data.cwd) || parts[0].slice(folder.startsWith(encode(os.homedir()) + '-') ? encode(os.homedir()).length + 1 : 0); if (!sub) agent = own ? chat?.agent || 'assistant' : '*direct';
    for (const [id, r] of data.ids) { if (r.day < first || seen.has(id)) continue; seen.add(id); rows.push({ ...r, project, agent }); } // a copied chat repeats old messages: count them once
  }
  return { at: Date.now(), days: DAYS, rows: group(rows) };
}
function group(rows) { const m = new Map(); for (const r of rows) { const k = `${r.day}|${r.project}|${r.agent}|${r.model}`, x = m.get(k) || { day: r.day, project: r.project, agent: r.agent, model: r.model, w: 0, out: 0, n: 0 }; x.w += r.w; x.out += r.out; x.n++; m.set(k, x); } return [...m.values()]; }

let plan = { at: 0, data: null }, asking = null;
/** The plan's own limits (5 hours, week), asked from Claude Code without sending a message. */
export function limits(open) {
  if (Date.now() - plan.at < 5 * 60000) return Promise.resolve(plan.data);
  return asking ??= (async () => {
    const q = open(); let timer;
    try {
      const fn = q.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET; if (!fn) return null;
      const r = await Promise.race([fn.call(q, { skipBehaviors: true }), new Promise((_, no) => { timer = setTimeout(() => no(new Error('timeout')), 40000); })]);
      const w = x => x && x.utilization != null ? { used: Math.round(x.utilization_precise ?? x.utilization), resets: x.resets_at } : null, l = r.rate_limits;
      return l ? { plan: r.subscription_type, five: w(l.five_hour), week: w(l.seven_day) } : null;
    } catch { return null; } finally { clearTimeout(timer); try { q.done?.(); } catch {} }
  })().then(d => { plan = { at: d ? Date.now() : Date.now() - 4 * 60000, data: d }; return d; }).finally(() => { asking = null; });
}
