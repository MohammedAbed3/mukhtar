// "Today": what was done since yesterday, what waits for the owner, and the one thing to start with. Counted from files and git, no AI call.
import { daysTo } from './tasks.mjs';
const MIN = 60000; let cache = { at: 0, data: null };
async function commits(projects, git, since) {
  if (Date.now() - cache.at < 3 * MIN) return cache.data;
  const data = (await Promise.all(projects.map(async p => {
    const logs = await Promise.all(p.dirs.map(d => git(d, 'log', '--all', '--no-merges', `--since=${since.toISOString()}`, '-200', '--format=%ct%x09%s')));
    const list = logs.flatMap(l => (l || '').split('\n').filter(Boolean)).map(l => { const [t, ...s] = l.split('\t'); return { at: +t * 1000, text: s.join(' ').slice(0, 140) }; }).sort((a, b) => b.at - a.at);
    return list.length ? { project: p.short, count: list.length, items: list.slice(0, 4).map(x => x.text) } : null;
  }))).filter(Boolean).sort((a, b) => b.count - a.count);
  cache = { at: Date.now(), data }; return data;
}
export async function today({ projects, git, works, chats, manager, tasks, decisions }) {
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - 1); const t0 = since.getTime();
  const open = tasks.filter(t => !t.done && t.date).map(t => ({ ...t, days: daysTo(t.date) })).sort((a, b) => a.days - b.days);
  const asks = chats.filter(c => c.asks), fresh = works.filter(w => w.state === 'new' && !w.sample), left = manager.filter(m => m.verdict === 'wait' && Date.parse(m.at) >= t0);
  const first = decisions.findLast(d => /أولوية|priority/i.test(d.decision) && decisions.findLast(x => x.project === d.project) === d);
  const top = asks.length ? { kind: 'ask', title: asks[0].title, chat: asks[0].id, n: asks.length }
    : open[0]?.days < 0 ? { kind: 'late', task: open[0].task, project: open[0].project, days: -open[0].days }
    : open[0]?.days <= 3 ? { kind: 'due', task: open[0].task, project: open[0].project, days: open[0].days }
    : first ? { kind: 'priority', project: first.project.split(' (')[0], why: first.why }
    : fresh.length ? { kind: 'review', n: fresh.length } : open[0] ? { kind: 'due', task: open[0].task, project: open[0].project, days: open[0].days } : { kind: 'free' };
  return { top, asks: asks.map(c => ({ id: c.id, title: c.title, agent: c.agent, n: c.asks })), review: fresh.length, left: left.map(m => ({ what: m.what, why: m.why, chat: m.chat, at: m.at })),
    due: open.filter(t => t.days <= 7).slice(0, 8), commits: await commits(projects, git, since),
    works: works.filter(w => w.at >= t0 && !w.sample).slice(0, 6), chats: chats.filter(c => c.own && c.at >= t0 && !c.asks).slice(0, 6).map(c => ({ id: c.id, title: c.title, agent: c.agent, at: c.at, status: c.status })) };
}
