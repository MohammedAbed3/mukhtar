// The route of a finished piece of work: maker -> checks -> fixes -> oversight -> the owner.
// The server knows from the files whether something was delivered, and does not let the agent finish before its checks ran.
import fs from 'node:fs'; import path from 'node:path';
export const ROUTES = {
  'social-video': ['legal', 'reviewer', 'oversight'], 'social-designer': ['legal', 'reviewer', 'oversight'],
  'ux-designer': ['reviewer', 'oversight'], marketing: ['legal', 'accounting', 'reviewer', 'oversight'],
  legal: ['reviewer', 'oversight'], accounting: ['reviewer', 'oversight'],
};
export const MODES = { full: 'كاملة', quick: 'سريعة', none: 'بدون' };
export const gatesFor = (agent, mode) => mode === 'none' ? [] : mode === 'quick' ? (ROUTES[agent] ? ['reviewer'] : []) : ROUTES[agent] || [];
const OUT = /\.(mp4|mov|webm|png|jpe?g|webp|gif|pdf|pptx|docx|xlsx|md|html|srt|csv)$/i, SKIP = /^(node_modules|public|src|tools|_s|bundle|stills|\.git|\.remotion)$/i, NOT = /(^|[\\/])(REVIEW|NOTES|README-dev)\.md$|stills\.jpg$|sheet\.jpg$/i;
/** Delivered files under work/<project>/<role>/ changed since `since`: [{file, at}] */
export function delivered(work, role, since) {
  const out = [];
  const walk = (dir, depth) => { let l; try { l = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of l) { const p = path.join(dir, e.name); if (e.isDirectory()) { if (!SKIP.test(e.name) && depth < 6) walk(p, depth + 1); continue; } if (!OUT.test(e.name) || NOT.test(p)) continue; try { const at = fs.statSync(p).mtimeMs; if (at > since) out.push({ file: p, at }); } catch {} } };
  let projects; try { projects = fs.readdirSync(work, { withFileTypes: true }).filter(e => e.isDirectory() && e.name !== '_samples'); } catch { return []; }
  for (const p of projects) walk(path.join(work, p.name, role), 0);
  return out;
}
/** What is still missing. `runs` = [{type, at}] checks started in this turn, `files` = delivered(). */
export function missing(gates, files, runs) {
  if (!files.length) return [];
  const first = Math.min(...files.map(f => f.at)), last = Math.max(...files.map(f => f.at)), final = files.filter(f => /\.(mp4|mov|webm|png|jpe?g|webp|pdf|pptx|docx|xlsx)$/i.test(f.file)), seen = final.length ? Math.min(...final.map(f => f.at)) : first;
  return gates.filter(g => !runs.some(r => r.type === g && r.at >= (g === 'oversight' ? last : g === 'reviewer' ? seen : first)));
}
/** The state of every step, for the page. */
export const steps = (gates, files, runs, active) => gates.map(g => ({ id: g, state: active.includes(g) ? 'on' : files.length && !missing([g], files, runs).length ? 'done' : 'wait' }));
export const BRIEF = (agent, mode) => { const g = gatesFor(agent, mode); return !g.length ? 'the owner turned the review route off for this chat: check your own work and deliver.' : `Review route for finished work in this chat: you -> ${g.filter(x => x !== 'oversight').join(' + ')} -> your fixes${g.includes('oversight') ? ' -> oversight' : ''} -> the owner. Follow ROUTES.md in the desk folder. You start the checks yourself with the Agent tool (only these agents; the maker is always you). Questions, ideas and drafts need no checks; files delivered under work/ do, and you cannot finish before they ran.`; };
export const BLOCK = (need, files) => `Not finished yet: delivered files have not passed these checks: ${need.join(', ')}. Files: ${files.slice(0, 8).map(f => f.file).join(' ; ')}. ${need.length === 1 && need[0] === 'oversight' ? 'Fix what the other checks found, write REVIEW.md, then start oversight last.' : 'Start them now with the Agent tool, in parallel (oversight alone and last).'} See ROUTES.md. If a check cannot run, say so plainly in the final message.`;
