// Assistant desk: a local-only web page that talks to Claude Code on this PC.
// Listens on 127.0.0.1 only. No API key: it uses the Claude login already on the machine.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reasonToAsk, canDelegate, backup } from './policy.mjs';
import { newer } from '../tools/brand-check.mjs';
import { judge, decisions as managerDecisions, record } from './manager.mjs';
import { MODES, gatesFor, delivered, missing, steps, BRIEF, BLOCK } from './route.mjs';
import * as works from './works.mjs';
import { tasks, change as changeTask, today as dayOf } from './tasks.mjs';
import { today } from './brief.mjs';
import { usage, limits } from './usage.mjs';
import { createPhone } from './phone.mjs';
import { inEnglish } from './public/en.js';
import { clean as cleanVideo, line as videoLine, brief as videoBrief } from './public/video.js';
import { query, listSessions, getSessionMessages } from '@anthropic-ai/claude-agent-sdk';

const APP = path.dirname(fileURLToPath(import.meta.url));
const DESK = path.dirname(APP);
const HOME = os.homedir();
const AGENTS = [path.join(DESK, '.claude', 'agents'), path.join(HOME, '.claude', 'agents')].find(d => fs.existsSync(path.join(d, 'reviewer.md'))) || path.join(DESK, '.claude', 'agents');
const DATA = process.env.DESK_DATA || path.join(APP, 'data');
const CONFIG = (() => { try { return JSON.parse(fs.readFileSync(path.join(DESK, 'desk.config.json'), 'utf8')); } catch { return {}; } })();
const oneLine = (s, d) => String(s || d).replace(/[\r\n<>`]+/g, ' ').trim().slice(0, 80) || d;
const OWNER = oneLine(CONFIG.owner, 'the owner'), LANGUAGE = oneLine(CONFIG.language, 'Arabic (Levantine)');
const UI = CONFIG.ui === 'en' ? 'en' : 'ar';
const PORT = Number(process.env.DESK_PORT || CONFIG.port || 4747);
const HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
const IDLE_MS = 15 * 60 * 1000, WORK = path.join(DESK, 'work'), TASKS = path.join(DESK, 'TASKS.md'), shown = works.store(path.join(DATA, 'works.json'));
fs.mkdirSync(DATA, { recursive: true });

// Clean environment: never bill an API key, and do not inherit a parent Claude session.
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
  !/^(ANTHROPIC_|CLAUDECODE$|CLAUDE_)/.test(k) || k === 'CLAUDE_CODE_GIT_BASH_PATH'));

// Use the Claude Code that VS Code keeps up to date; without it the SDK's own copy is used.
function claudeExe() {
  const dir = path.join(HOME, '.vscode', 'extensions');
  const ver = n => n.match(/claude-code-(\d+)\.(\d+)\.(\d+)/)?.slice(1).reduce((t, x) => t * 1e5 + +x, 0) || 0;
  try {
    return fs.readdirSync(dir).filter(n => n.startsWith('anthropic.claude-code-')).sort((x, y) => ver(y) - ver(x))
      .map(n => path.join(dir, n, 'resources', 'native-binary', process.platform === 'win32' ? 'claude.exe' : 'claude')).find(f => fs.existsSync(f));
  } catch {}
}

const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const log = (...a) => fs.appendFile(path.join(DATA, 'server.log'), `${new Date().toISOString()} ${a.join(' ')}\n`, () => {});

// ---------- projects, decisions, team ----------
const rows = md => md.split('\n').filter(l => /^\|/.test(l) && !/^\|[\s:|-]+\|?\s*$/.test(l))
  .map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
const plain = s => s.replace(/\*\*|`/g, '');

const isAbs = p => /^[A-Za-z]:/.test(p) || path.isAbsolute(p);
const ticked = cell => [...cell.matchAll(/`([^`]+)`/g)].map(m => m[1]);
function projectDir(cell) {
  const raw = ticked(cell)[0];
  if (!raw) return null;
  return isAbs(raw) ? raw : path.join(HOME, raw);
}
// A project may have a second folder (its website) written beside the first: "`C:\x\server` + `web`".
const projectDirs = cell => { const main = projectDir(cell); return main ? [main, ...ticked(cell).slice(1).map(d => isAbs(d) ? d : path.join(path.dirname(main), d))] : []; };

function parseProjects() {
  const out = [];
  for (const block of read(path.join(DESK, 'PROJECTS.md')).split(/^## /m).slice(1)) {
    const group = block.split('\n')[0].trim();
    for (const r of rows(block).slice(1)) {
      if (r.length < 4) continue;
      out.push({ group, name: plain(r[0]), dir: projectDir(r[1]), dirs: projectDirs(r[1]), last: r[2], note: plain(r[3]) });
    }
  }
  return out;
}

const git = (dir, ...args) => new Promise(res => execFile('git', ['--no-optional-locks', '-C', dir, ...args],
  { timeout: 15000, windowsHide: true, maxBuffer: 4e6 }, (e, out) => res(e ? null : out)));

const WEEKS = 16;
let projectCache = { at: 0, data: null, run: null };
async function liveProjects(force) {
  if (!force && projectCache.data && Date.now() - projectCache.at < 5 * 60 * 1000) return projectCache.data;
  projectCache.run ??= (async () => {
    const data = await Promise.all(parseProjects().map(async p => {
      if (!p.dir || !fs.existsSync(p.dir)) return { ...p, missing: true };
      if (!fs.existsSync(path.join(p.dir, '.git'))) return { ...p, git: false };
      const [dates, dirty, branch] = await Promise.all([
        git(p.dir, 'log', '--all', `--since=${WEEKS} weeks ago`, '--format=%ct'),
        git(p.dir, 'status', '--porcelain'), git(p.dir, 'branch', '--show-current')]);
      const newest = await git(p.dir, 'log', '--all', '-1', '--format=%cs');
      const weeks = Array(WEEKS).fill(0);
      for (const t of (dates || '').split('\n').filter(Boolean)) {
        const i = Math.floor((Date.now() / 1000 - t) / 604800);
        if (i >= 0 && i < WEEKS) weeks[WEEKS - 1 - i]++;
      }
      return { ...p, git: true, weeks, last: newest?.trim() || p.last, branch: branch?.trim(),
        dirty: dirty === null ? null : dirty.split('\n').filter(Boolean).length };
    }));
    projectCache = { at: Date.now(), data, run: null };
    return data;
  })().catch(e => { projectCache.run = null; throw e; });
  return projectCache.run;
}

const parseDecisions = () => rows(read(path.join(DESK, 'DECISIONS.md'))).slice(1)
  .filter(r => r.length >= 4).map(r => ({ date: r[0], project: r[1], decision: r[2], why: r[3] }));

function addDecision({ project, decision, why }) {
  const clean = s => String(s || '').replace(/[|\r\n]+/g, ' ').trim().slice(0, 300);
  project = clean(project); decision = clean(decision);
  if (!project || !decision) throw new Error('bad decision');
  const file = path.join(DESK, 'DECISIONS.md');
  const lines = read(file).split('\n');
  const last = lines.findLastIndex(l => l.startsWith('|'));
  if (last < 0) throw new Error('DECISIONS.md has no table');
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  lines.splice(last + 1, 0, `| ${today} | ${project} | ${decision} | ${clean(why) || 'من صفحة المكتب'} |`);
  fs.writeFileSync(file, lines.join('\n'));
}

// Takes back the newest decision, only if it is the one the page just saved.
function undoDecision({ project, decision }) {
  const file = path.join(DESK, 'DECISIONS.md'), lines = read(file).split('\n'), last = lines.findLastIndex(l => l.startsWith('|'));
  const r = rows(lines[last] || '')[0] || [];
  if (r[1] !== project || r[2] !== decision || r[3] !== 'من صفحة المكتب') throw new Error('في قرار أحدث منه');
  lines.splice(last, 1); fs.writeFileSync(file, lines.join('\n'));
}

// Identity cards: brands/*.md, tied to a project by their "project:" line.
// Identity file: BRAND.md inside the project (".BRAND.md" where the folder itself is published), otherwise brands/<slug>.md here.
function cardAt(file) {
  const head = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]; if (head == null) return null;
  return { file, slug: head.match(/^slug:\s*"?([a-z0-9-]+)/mi)?.[1] || path.basename(file, '.md').toLowerCase(), arabic: head.match(/^video_arabic:\s*"?(ar|ps|eg)\b/m)?.[1], project: head.match(/^project:\s*"?(.+?)"?\s*$/m)?.[1], colors: (head.match(/^colors:.*$/m)?.[0].match(/#[0-9a-f]{6}\b/gi) || []).slice(0, 4) };
}
function brandCards() {
  const dir = path.join(DESK, 'brands'); let files = []; try { files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'README.md'); } catch {}
  const here = files.map(f => cardAt(path.join(dir, f))).filter(Boolean);
  return parseProjects().flatMap(p => {
    const name = shortName(p.name), own = p.dirs.flatMap(d => ['BRAND.md', '.BRAND.md'].map(f => path.join(d, f))).find(f => fs.existsSync(f));
    const c = own && cardAt(own) || here.find(c => c.project === name); return c ? [{ ...c, project: name }] : [];
  });
}
const shortName = n => n.split(' (')[0].trim();
function projectNames() {
  const cards = brandCards();
  return parseProjects().map(p => { const name = shortName(p.name), c = cards.find(c => c.project === name); return { name, group: p.group.split(' (')[0], card: !!c, slug: c?.slug, file: c?.file, arabic: c?.arabic, colors: c?.colors || [], old: !!c && newer(c, p.dirs).length > 0 }; });
}
const stale = (c, p) => { const l = newer(c, p.dirs); return l.length ? ` THE IDENTITY FILE MAY BE OLD. Changed after it was written: ${l.slice(0, 8).join(', ')}. If this message asks for any design, video, image or copy, do this before anything else: open those files, compare colours, fonts, radius, buttons, logo and mascot with the identity file, correct the file and its "checked" date (save it even if nothing differs, so the check is recorded), and tell ${OWNER} in one line what changed. Never start from the old look. A proposal that is not applied or approved (see HANDOFF.md) is not the identity yet.` : ' Checked now: its source files have not changed since it was written.'; };
// What "@name" and "#project" in a message stand for, told to the agent but not shown in the chat.
function explainRefs(refs, agent) {
  const out = [], all = parseProjects(), cards = brandCards(), members = team();
  for (const r of (Array.isArray(refs) ? refs : []).slice(0, 12)) {
    if (r?.kind === '#') {
      const p = all.find(p => shortName(p.name) === r.id); if (!p) continue; const c = cards.find(c => c.project === r.id);
      out.push(`#${r.id} = project "${p.name}". Folder: ${p.dir || 'see PROJECTS.md'}. Status: ${p.note} ${c ? `Identity file: ${c.file}. For any design, video, image or copy, read it first and stay inside it; it is enough, so do not study the whole project for the look;${stale(c, p)} give this path to any agent you brief.` : `It has no identity file. If the task is design, video, image or copy, make one first from its real code, following ${path.join(DESK, 'brands', 'README.md')}.`}`);
    } else if (r?.kind === '@') {
      const a = members.find(a => a.id === r.id); if (!a || a.id === agent) continue;
      out.push(`@${a.id} = team member (${a.role}). Role file: ${path.join(AGENTS, a.id + '.md')}. ${agent ? `You cannot give them work from this chat. If ${OWNER} asks about them, answer from the files; if they should do something, do your own part and say to ask from the assistant chat.` : `If ${OWNER} is asking for work, this member does it: delegate with the Agent tool. If it is only asking about them, just answer.`}`);
    }
  }
  return out.length ? `\n<ide_desk_refs>\n${out.join('\n')}\n</ide_desk_refs>` : '';
}

function team() {
  const roles = Object.fromEntries(rows(read(path.join(DESK, 'TEAM.md'))).map(r => [r[0], { role: r[1], edits: r[2] === 'نعم' }]));
  let files = [];
  try { files = fs.readdirSync(AGENTS).filter(f => f.endsWith('.md')); } catch {}
  return files.map(f => {
    const id = f.slice(0, -3);
    return { id, role: roles[id]?.role || read(path.join(AGENTS, f)).match(/^description:\s*"?(.*?)"?\s*$/m)?.[1] || '', edits: roles[id]?.edits ?? null };
  });
}

// ---------- chats ----------
const META = path.join(DATA, 'chats.json');
let meta = {}; try { meta = JSON.parse(read(META) || '{}'); } catch {}
const saveMeta = () => fs.writeFileSync(META, JSON.stringify(meta, null, 1));
const chats = new Map();
const clients = new Set();
const send = e => { const s = `data: ${JSON.stringify(e)}\n\n`; for (const c of clients) c.write(s); };

const NOISE = [/<system-reminder[\s\S]*?<\/system-reminder[^>]*>/g, /<task-notification>[\s\S]*?<\/task-notification>/g,
  /<(ide_[a-z_]+|command-[a-z]+|local-command-[a-z]+)>[\s\S]*?<\/\1>/g];
function cleanUser(t) {
  if (t.includes('<agent-message')) return '';
  for (const r of NOISE) t = t.replace(r, '');
  t = t.trim();
  return /^(\[SYSTEM NOTIFICATION|Another Claude session|Base directory for this skill|# Environment update|Caveat:|\[Request interrupted)/.test(t) ? '' : t;
}
const short = (s, n = 160) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const toolNote = (name, i = {}) => short(i.description || i.file_path || i.pattern || i.query || i.url || i.skill || i.command || '');

function addBlocks(msgs, content) {
  let m = msgs.at(-1);
  if (!m || m.role !== 'assistant') msgs.push(m = { role: 'assistant', parts: [] });
  for (const b of content) {
    if (b.type === 'text' && b.text.trim()) m.parts.push({ t: 'text', text: b.text });
    if (b.type === 'tool_use') m.parts.push({ t: 'tool', id: b.id, name: b.name, agent: b.input?.subagent_type, note: toolNote(b.name, b.input) });
  }
}
const textOf = c => typeof c === 'string' ? c : Array.isArray(c) ? c.filter(b => b.type === 'text').map(b => b.text).join('\n') : '';

async function history(id) {
  const msgs = [];
  for (const m of await getSessionMessages(id, { dir: DESK })) {
    if (m.parent_tool_use_id) continue;
    if (m.type === 'assistant' && Array.isArray(m.message?.content)) addBlocks(msgs, m.message.content);
    if (m.type === 'user') { const t = cleanUser(textOf(m.message?.content)); if (t) msgs.push({ role: 'user', parts: [{ t: 'text', text: t }] }); }
  }
  return msgs.filter(m => m.parts.length);
}

const newChat = (id, extra) => ({ id, msgs: [], live: '', status: 'idle', asks: new Map(), agents: new Map(), q: null, push: null, ...extra });
async function getChat(id) {
  if (chats.has(id)) return chats.get(id);
  const c = newChat(id, { saved: true, agent: meta[id]?.agent || null, msgs: await history(id) });
  if (!chats.has(id)) chats.set(id, c);
  return chats.get(id);
}
const view = c => ({ id: c.id, agent: c.agent, msgs: c.msgs, live: c.live, status: c.status, own: !!meta[c.id], video: meta[c.id]?.video, review: meta[c.id]?.review, route: c.route || [], reviewable: gatesFor(c.agent, 'full').length > 0,
  asks: [...c.asks.values()].map(a => a.pub), agents: [...c.agents.values()] });
const setStatus = (c, status, error) => { c.status = status; send({ type: 'status', chat: c.id, status, error }); };

// Ordinary work runs by itself (policy.mjs). The rest waits this long for the owner. Then the assistant decides what it may
// (manager.mjs); what is the owner's alone stays undone and the agent goes on without it.
const WAIT_MS = Number(process.env.DESK_WAIT_MS) || 10 * 60 * 1000;
// The owner's switch "Mukhtar decides": what the assistant may decide goes to it at once instead of after the wait.
const LEAD = path.join(DATA, 'lead.json');
let lead = false; try { lead = JSON.parse(fs.readFileSync(LEAD, 'utf8')).on === true; } catch {}
function setLead(on) { lead = on === true; fs.writeFileSync(LEAD, JSON.stringify({ on: lead, at: new Date().toISOString() })); if (lead) for (const c of chats.values()) for (const a of [...c.asks.values()]) a.decide(); send({ type: 'lead', on: lead }); return { lead }; }
function detailOf(name, i) {
  if (i.command) return i.command;
  if (name === 'Write') return `${i.file_path}\n\n${i.content}`;
  if (name === 'Edit') return `${i.file_path}\n\n- ${i.old_string}\n\n+ ${i.new_string}`;
  return Object.entries(i).map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v, null, 1)}`).join('\n');
}
function canUseTool(c) {
  return (name, input, o) => {
    let why = 'تعذّر الفحص';
    try { why = reasonToAsk(name, input, parseProjects().map(p => p.dir)); if (!why) backup(name, input, path.join(DATA, 'backup')); } catch (e) { why = 'تعذّر الفحص'; log('policy', e.message); }
    fs.appendFile(path.join(DATA, 'approvals.log'), `${new Date().toISOString()} ${why ? `ASK (${why})` : 'auto'} ${name} ${toolNote(name, input)}\n`, () => {});
    if (!why) return Promise.resolve({ behavior: 'allow', updatedInput: input });
    return new Promise(done => {
      const id = randomUUID();
      const session = o.suppressAlwaysAllowRule ? [] : (o.suggestions || []).map(s => ({ ...s, destination: 'session' }));
      const finish = r => { clearTimeout(timer); if (c.asks.delete(id)) { phone.closed(id); send({ type: 'answered', chat: c.id, id }); done(r); } };
      const pub = { id, tool: name, reason: name === 'AskUserQuestion' ? '' : why, canAlways: session.length > 0, fromAgent: !!o.agentID,
        detail: name === 'AskUserQuestion' ? '' : detailOf(name, input).slice(0, 6000),
        note: name === 'Bash' || name === 'PowerShell' ? short(input.description) : '',
        questions: name === 'AskUserQuestion' ? input.questions : null };
      c.asks.set(id, { pub, decide: () => { if (canDelegate(why) && !pub.judging && !pub.left) { clearTimeout(timer); decide(true); } }, answer: a => {
        if (!a.allow) return finish({ behavior: 'deny', message: a.message ? `${OWNER} declined: ${a.message}` : `${OWNER} declined this action. Do not retry it; ask what they prefer.` });
        finish({ behavior: 'allow', updatedInput: pub.questions ? { ...input, answers: a.answers || {} } : input, ...(a.always ? { updatedPermissions: session } : {}) });
      } });
      const away = () => finish({ behavior: 'deny', message: name === 'AskUserQuestion'
        ? `${OWNER} is away. If the question is about detail, choose the sensible default and list it in your final message; if it is the owner's decision, leave that part and list it.`
        : `${OWNER} is away and has not approved this. Do not do it and do not look for another way to do it. Finish everything that does not depend on it, then list it in your final message as waiting for approval.` });
      const toPhone = () => phone.ask(c.id, meta[c.id]?.title || '', pub, name === 'AskUserQuestion' ? '' : name);
      const decide = async now => {
        if (!canDelegate(why) || pub.left) return away();
        pub.judging = true; send({ type: 'judging', chat: c.id, id });
        let v; try {
          v = await judge({ now, desk: DESK, file: path.join(DATA, 'manager.json'), env: ENV, exe: claudeExe(), signal: o.signal, still: () => c.asks.has(id), request: () => ({
            tool: name, whyItNeedsApproval: why, detail: pub.questions || pub.detail, agentNote: pub.note, fromTeamAgent: pub.fromAgent, chatWith: c.agent || 'assistant',
            ownerSaid: c.msgs.filter(m => m.role === 'user').slice(-3).map(m => short(m.parts.map(x => x.text).join(' '), 1500)),
            agentLastText: short(c.msgs.at(-1)?.role === 'assistant' ? c.msgs.at(-1).parts.filter(x => x.t === 'text').at(-1)?.text : '', 1200),
            otherRunningWork: [...chats.values()].filter(x => x !== c && x.status === 'busy').map(x => ({ title: meta[x.id]?.title, agents: [...x.agents.values()], waitingFor: [...x.asks.values()].map(a => short(a.pub.note || a.pub.detail, 200)) })) }) });
        } catch (e) { log('manager', e.message); }
        if (!c.asks.has(id)) return; // answered meanwhile: that answer stands
        const answers = Object.fromEntries((v?.answers || []).map(a => [a.question, a.answer]));
        if (v?.verdict === 'approve' && pub.questions && !pub.questions.every(x => answers[x.question])) v = null;
        record(path.join(DATA, 'manager.json'), { verdict: v?.verdict || 'wait', what: short(pub.questions ? pub.questions.map(x => `${x.question} ${answers[x.question] ? `← ${answers[x.question]}` : ''}`).join(' / ') : pub.note || pub.detail, 300), detail: short(pub.detail, 500), why: v?.why || 'ما قدرت أقيّمها، فتركتها إلك.', undo: v?.undo || '', chat: c.id, title: meta[c.id]?.title });
        send({ type: 'manager' });
        if (v?.verdict === 'approve') return finish({ behavior: 'allow', updatedInput: pub.questions ? { ...input, answers } : input });
        if (v?.verdict === 'deny') return finish({ behavior: 'deny', message: `${OWNER} is away; the assistant declined this: ${v.why} Do not do it another way. Continue with the rest and mention it at the end.` });
        if (!now) return away();
        pub.judging = false; pub.left = v?.why || 'ما قدرت أقيّمها، فتركتها إلك.'; send({ type: 'left', chat: c.id, id, why: pub.left }); toPhone(); timer = setTimeout(away, WAIT_MS); // the owner may be right here: the card stays open
      };
      let timer = setTimeout(decide, phone.on && !canDelegate(why) ? Math.max(WAIT_MS, 30 * 60 * 1000) : WAIT_MS); // with the phone paired an answer may still come
      o.signal.addEventListener('abort', () => finish({ behavior: 'deny', message: 'Stopped.' }));
      send({ type: 'ask', chat: c.id, ask: pub });
      if (lead && canDelegate(why)) c.asks.get(id).decide(); else toPhone();
    });
  };
}

const phone = createPhone({ file: process.env.DESK_DATA ? path.join(DATA, 'phone.secret.json') : path.join(HOME, '.mukhtar', `phone-${createHash('sha256').update(DESK.toLowerCase()).digest('hex').slice(0, 10)}.secret.json`), log, t: s => UI === 'en' ? inEnglish(s) : s, status: async () => briefText(await todayData()),
  onAnswer: (chat, id, a) => { const x = chats.get(chat)?.asks.get(id); if (!x) return false; x.answer(a); return true; } });

// ---------- today, finished work, usage ----------
const roles = () => team().map(a => a.id);
const workList = () => works.list(WORK, shown, roles());
const shortPlaces = () => parseProjects().map(p => ({ ...p, short: shortName(p.name) }));
async function todayData() { return today({ projects: shortPlaces().filter(p => p.dirs.length && p.dirs.some(d => fs.existsSync(path.join(d, '.git')))), git, works: workList(), chats: await sessions(), manager: managerDecisions(path.join(DATA, 'manager.json')), tasks: tasks(TASKS), decisions: parseDecisions() }); }
function briefText(d) { // the same summary as plain text, for the phone
  const t = s => UI === 'en' ? inEnglish(s) : s, out = [`${t('ملخص اليوم')} ${dayOf()}`], list = (h, l) => l.length && out.push(`\n${t(h)}`, ...l.map(x => `• ${x}`));
  list('بستنى ردك', d.asks.map(a => a.title)); if (d.review) out.push(`\n${t('شغل جديد ما شفته')}: ${d.review}`);
  list('مواعيد قريبة', d.due.map(x => `${x.date}: ${x.task}${x.project ? ` (${x.project})` : ''}`)); list('شو انعمل من مبارح', d.commits.map(c => `${c.project}: ${c.count}`));
  return out.length > 1 ? out.join('\n') : `${out[0]}\n\n${t('ما في إشي بستناك.')}`;
}
setInterval(() => { const d = new Date(); if (d.getHours() >= 9 && d.getHours() < 21) phone.morning(dayOf(d)); }, 60000).unref();
const usagePlaces = () => usage({ places: shortPlaces().map(p => ({ name: p.short, dirs: p.dirs })), desk: DESK, chats: Object.fromEntries(Object.entries(meta).map(([id, m]) => [id, { agent: m.agent, project: m.project || m.video?.project }])) });
setTimeout(() => usagePlaces().catch(e => log('usage', e.message)), 20000).unref();
const planLimits = () => limits(() => { // a chat that is open already can tell; otherwise Claude Code is started without sending anything
  const live = [...chats.values()].find(c => c.q)?.q, key = 'usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET'; if (live?.[key]) return { [key]: o => live[key](o) };
  const stop = new AbortController(), q = query({ prompt: (async function* () { await new Promise(r => stop.signal.addEventListener('abort', r)); })(), options: { cwd: DESK, env: ENV, pathToClaudeCodeExecutable: claudeExe(), settingSources: [], persistSession: false, tools: [], abortController: stop } });
  (async () => { try { for await (const _ of q); } catch {} })();
  return { [key]: q[key] && (o => q[key](o)), done: () => stop.abort() };
});
const MUSIC = path.join(DESK, 'library', 'sounds');
let songs = { at: 0, list: [] };
function music() {
  const f = path.join(MUSIC, 'index.json'); let at; try { at = fs.statSync(f).mtimeMs; } catch { return []; }
  if (at !== songs.at) try { songs = { at, list: JSON.parse(read(f).replace(/:\s*-?(NaN|Infinity)\b/g, ': null')).filter(x => x.role === 'music').map(x => ({ id: x.id, title: x.title || x.id, use: x.use || [], feel: x.feel || [], bpm: x.bpm || 0, length: Math.round(x.full || x.dur || 0), by: x.by || '', licence: x.licence || '', credit: x.credit || '', source: /^https:/.test(x.source || '') ? x.source : '', file: x.file })) }; } catch (e) { log('music', e.message); }
  return songs.list;
}
function songFile(id) { const s = music().find(x => x.id === id); if (!s) return null; try { const root = fs.realpathSync.native(path.join(MUSIC, 'raw')), f = fs.realpathSync.native(path.join(root, s.file)); return f.startsWith(root + path.sep) && /\.(mp3|wav|ogg|m4a|flac)$/i.test(f) ? f : null; } catch { return null; } }

const SITE_NOTE = `You are running inside "the desk", ${OWNER}'s own local web page (not VS Code). They see your text as Markdown, and only important actions (publish, send, pay, delete, secrets, system changes, unknown commands) appear as a card with approve and decline buttons; ordinary reading, writing and rendering runs by itself. The owner may be away: do not stop for choices of taste, format or detail. Pick the sensible default, finish the whole job, and list your choices at the end. Ask only when a wrong guess would waste the work. If something waits for approval, do everything else first. After a wait without an answer the assistant may decide installs, unknown commands and questions for them; publishing, sending, paying and deleting only the owner approves. Dates and tasks are in TASKS.md (columns: date, project, task, state): when the owner names a deadline or asks for a reminder, add a row there. Deliver finished files under work/<project>/<role>/<job>/ so they appear in the gallery; the owner's verdicts are in app/data/works.json. Write files with the Write and Edit tools, use plain separate commands, and keep work inside the project or the work folder, because long combined shell commands may need approval. Follow CLAUDE.md in this folder: read PROJECTS.md, DECISIONS.md and TEAM.md when the request concerns projects or the team. Reply in ${LANGUAGE}.`;

async function start(c) {
  let wake; const queue = [];
  c.push = m => { queue.push(m); wake?.(); };
  const input = (async function* () {
    for (;;) { while (queue.length) yield queue.shift(); await new Promise(r => wake = r); if (c.closing) return; }
  })();
  c.closing = false;
  c.stopInput = () => { c.closing = true; wake?.(); };
  const options = {
    cwd: DESK, env: ENV, pathToClaudeCodeExecutable: claudeExe(), permissionMode: 'default', includePartialMessages: true, canUseTool: canUseTool(c),
    systemPrompt: { type: 'preset', preset: 'claude_code', append: SITE_NOTE },
    settingSources: ['user', 'project', 'local'],
    stderr: s => log('claude:', short(s, 400)),
    ...(c.agent ? { agent: c.agent, ...leadAgent(c.agent), hooks: { Stop: [{ hooks: [() => onStop(c)] }] } } : {}),
    ...(c.forkFrom ? { resume: c.forkFrom, forkSession: true, sessionId: c.id } : c.saved ? { resume: c.id } : { sessionId: c.id }),
  };
  const q = c.q = query({ prompt: input, options });
  let error;
  (async () => {
    try { for await (const m of q) onMessage(c, m); }
    catch (e) { error = e.message; log('chat', c.id, e.stack); }
    finally {
      if (c.q === q) {
        c.q = c.push = null; c.agents.clear();
        for (const a of [...c.asks.values()]) a.answer({ allow: false });
        if (error || c.status !== 'idle') setStatus(c, 'idle', error ? short(error, 400) : c.closing ? undefined : 'توقف Claude قبل ما يكمّل. ابعت رسالتك مرة ثانية.');
        send({ type: 'agents', chat: c.id, agents: [] });
      }
    }
  })();
}

const routeOf = c => { const gates = gatesFor(c.agent, meta[c.id]?.review || 'full'), files = c.agent && c.turnAt ? delivered(WORK, c.agent, c.turnAt) : []; return { gates, files, runs: c.runs || [] }; };
const sendRoute = c => { if (!c.agent) return; const r = routeOf(c); c.route = r.files.length || r.runs.length ? steps(r.gates, r.files, r.runs, [...c.agents.values()].map(a => a.type)) : []; send({ type: 'route', chat: c.id, steps: c.route }); };
async function onStop(c) {
  try { const { gates, files, runs } = routeOf(c), need = missing(gates, files, runs); sendRoute(c);
    if (!need.length || c.stopped || c.agents.size || (c.blocks = (c.blocks || 0) + 1) > 4) return {};
    return { decision: 'block', reason: BLOCK(need, files) };
  } catch (e) { log('route', e.message); return {}; }
}
/** In a direct chat the maker may start the checkers; in the team files makers cannot start anyone. */
function leadAgent(id) {
  const t = read(path.join(AGENTS, id + '.md')), head = t.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/); if (!head || !gatesFor(id, 'full').length) return {};
  const off = (head[1].match(/^disallowedTools:\s*(.*)$/m)?.[1] || '').split(',').map(x => x.trim()).filter(x => x && x !== 'Agent');
  return { agents: { [id]: { description: head[1].match(/^description:\s*"?(.*?)"?\s*$/m)?.[1] || id, prompt: t.slice(head[0].length), ...(off.length ? { disallowedTools: off } : {}) } } };
}

function onMessage(c, m) {
  c.touched = Date.now();
  if (m.type === 'system') {
    if (m.subtype === 'init' && !c.saved) { c.saved = true; c.forkFrom = null; }
    if (m.subtype === 'task_started' && m.subagent_type) { c.agents.set(m.task_id, { type: m.subagent_type, note: short(m.description) }); (c.runs ??= []).push({ type: m.subagent_type, at: Date.now() }); sendRoute(c); }
    else if (m.subtype === 'task_notification') { c.agents.delete(m.task_id); sendRoute(c); }
    else return;
    return send({ type: 'agents', chat: c.id, agents: [...c.agents.values()] });
  }
  if (m.parent_tool_use_id) return;
  if (m.type === 'stream_event') {
    const d = m.event.delta;
    if (m.event.type === 'content_block_delta' && d.type === 'text_delta') { c.live += d.text; send({ type: 'delta', chat: c.id, text: d.text }); }
    if (c.status === 'idle') setStatus(c, 'busy');
  } else if (m.type === 'assistant') {
    addBlocks(c.msgs, m.message.content); c.live = '';
    send({ type: 'last', chat: c.id, msg: c.msgs.at(-1), count: c.msgs.length });
  } else if (m.type === 'result') {
    const err = m.is_error ? short(m.result || m.errors?.join(' ') || m.subtype, 400) : undefined;
    try { if (c.turnAt) works.made(WORK, shown, [c.agent, ...(c.runs || []).map(r => r.type)].filter((x, i, l) => x && l.indexOf(x) === i).flatMap(x => delivered(WORK, x, c.turnAt)).map(f => f.file), c.id); } catch (e) { log('works', e.message); }
    if (!c.stopped && c.turnAt && Date.now() - c.turnAt > 60000) phone.finished(meta[c.id]?.title || '', err || '');
    c.live = ''; setStatus(c, 'idle', c.stopped ? undefined : err); c.stopped = false;
  }
}

async function say({ chat, text, agent, refs, video, review, ui }) {
  text = String(text || '').trim();
  if (!text) throw new Error('empty message');
  let c, from = null;
  if (chat) {
    c = await getChat(chat);
    if (!meta[chat]) { // opened elsewhere (VS Code): continue in a copy so two programs never write one conversation
      from = chat;
      c = newChat(randomUUID(), { forkFrom: chat, msgs: structuredClone(c.msgs) });
    }
  } else {
    if (agent && !team().some(a => a.id === agent)) throw new Error('unknown agent');
    c = newChat(randomUUID(), { agent: agent || null });
  }
  if (!meta[c.id]) { chats.set(c.id, c); meta[c.id] = { agent: c.agent || null, title: short(text, 70), from, at: Date.now() }; saveMeta(); }
  c.touched = Date.now();
  if (c.status !== 'busy') { c.turnAt = Date.now(); c.runs = []; }
  const about = (Array.isArray(refs) ? refs : []).filter(r => r?.kind === '#'); if (about.length === 1 && parseProjects().some(p => shortName(p.name) === about[0].id) && meta[c.id].project !== about[0].id) { meta[c.id].project = about[0].id; saveMeta(); }
  let extra = '';
  if (c.agent && gatesFor(c.agent, 'full').length) {
    const mode = Object.hasOwn(MODES, review) ? review : meta[c.id].review || 'full';
    if (mode !== meta[c.id].review) { meta[c.id].review = mode; saveMeta(); extra += `\n<ide_desk_route>\n${BRIEF(c.agent, mode)}\n</ide_desk_route>`; }
    if (c.status !== 'busy') { c.blocks = 0; c.route = []; send({ type: 'route', chat: c.id, steps: [] }); }
  }
  if (video) {
    const names = parseProjects().map(p => shortName(p.name)), marked = (Array.isArray(refs) ? refs : []).filter(r => r?.kind === '#' && names.includes(r.id));
    const v = cleanVideo(video, names); if (!v.project && marked.length === 1) v.project = marked[0].id;
    if (JSON.stringify(v) !== JSON.stringify(meta[c.id].video)) { // told once, then again only when something changes
      meta[c.id].video = v; saveMeta(); text += `\n\n${videoLine(v, ui === 'en' ? inEnglish : undefined)}`; extra += `\n<ide_desk_video>\n${videoBrief(v)}\n</ide_desk_video>`;
      if (v.project && !marked.some(r => r.id === v.project)) refs = [...(Array.isArray(refs) ? refs : []).slice(0, 11), { kind: '#', id: v.project }];
    }
  }
  c.msgs.push({ role: 'user', parts: [{ t: 'text', text }] });
  if (!c.q) try { await start(c); } catch (e) { c.q = null; c.msgs.pop(); throw e; }
  c.push({ type: 'user', message: { role: 'user', content: text + explainRefs(refs, c.agent) + extra }, parent_tool_use_id: null });
  setStatus(c, 'busy');
  return { id: c.id };
}

setInterval(() => { // free the Claude process of chats left idle
  for (const c of chats.values()) if (c.q && c.status === 'idle' && !c.asks.size && !c.agents.size && Date.now() - c.touched > IDLE_MS) c.stopInput();
}, 60000).unref();

async function sessions() {
  const list = await listSessions({ dir: DESK, includeWorktrees: false, limit: 60 });
  const out = list.filter(s => !s.archived).map(s => ({ id: s.sessionId, title: s.customTitle || meta[s.sessionId]?.title || s.summary, at: s.lastModified, agent: meta[s.sessionId]?.agent || null, own: !!meta[s.sessionId] }));
  for (const c of chats.values()) if (meta[c.id] && !out.some(s => s.id === c.id)) out.push({ id: c.id, title: meta[c.id].title, at: meta[c.id].at, agent: c.agent, own: true });
  return out.sort((a, b) => b.at - a.at).map(s => ({ ...s, status: chats.get(s.id)?.status || 'idle', asks: chats.get(s.id)?.asks.size || 0 }));
}

// ---------- http ----------
const NM = path.join(APP, 'node_modules');
const esc = s => s.replaceAll('"', '&quot;');
const englishPage = html => html.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">').replace(/>([^<>]+)</g, (m, s) => `>${s.replace(s.trim(), () => inEnglish(s.trim()))}<`).replace(/ (aria-label|placeholder|title)="([^"]+)"/g, (m, k, s) => ` ${k}="${esc(inEnglish(s))}"`);
const CSP = "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const STATIC = {
  ...Object.fromEntries(['en.js', 'i18n.js', 'pages.js'].map(f => ['/' + f, [path.join(APP, 'public', f), 'text/javascript']])),
  '/': [path.join(APP, 'public', 'index.html'), 'text/html'], '/app.js': [path.join(APP, 'public', 'app.js'), 'text/javascript'],
  '/style.css': [path.join(APP, 'public', 'style.css'), 'text/css'], '/icon.svg': [path.join(APP, 'public', 'icon.svg'), 'image/svg+xml'],
  '/band.svg': [path.join(APP, 'public', 'band.svg'), 'image/svg+xml'], '/mentions.js': [path.join(APP, 'public', 'mentions.js'), 'text/javascript'], '/videobar.js': [path.join(APP, 'public', 'videobar.js'), 'text/javascript'], '/video.js': [path.join(APP, 'public', 'video.js'), 'text/javascript'], '/look.js': [path.join(APP, 'public', 'look.js'), 'text/javascript'],
  '/office.js': [path.join(APP, 'public', 'office.js'), 'text/javascript'], '/vendor/three.js': [path.join(APP, 'public', 'vendor', 'three.js'), 'text/javascript'],
  '/marked.js': [path.join(NM, 'marked/lib/marked.esm.js'), 'text/javascript'], '/purify.js': [path.join(NM, 'dompurify/dist/purify.es.mjs'), 'text/javascript'],
};
for (const [fam, weights] of [['cairo', [400, 600, 700]]]) for (const w of weights) for (const s of ['arabic', 'latin'])
  STATIC[`/f/${fam}-${s}-${w}.woff2`] = [path.join(NM, '@fontsource', fam, 'files', `${fam}-${s}-${w}-normal.woff2`), 'font/woff2'];

const body = req => new Promise((res, rej) => {
  const parts = []; let n = 0;
  req.on('data', d => { n += d.length; if (n > 1e6) { rej(new Error('too large')); req.destroy(); } else parts.push(d); });
  req.on('end', () => { try { res(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { rej(e); } }); req.on('error', rej);
});
const need = id => { const c = chats.get(id); if (!c) throw new Error('chat not open'); return c; };
const POST = {
  '/api/say': say,
  '/api/stop': async ({ chat }) => { const c = need(chat); c.stopped = true; for (const a of [...c.asks.values()]) a.answer({ allow: false }); await c.q?.interrupt(); return {}; },
  '/api/answer': async b => { const a = need(b.chat).asks.get(b.id); if (!a) throw new Error('already answered'); a.answer(b); return {}; },
  '/api/lead': async b => setLead(b.on),
  '/api/task': async b => ({ tasks: changeTask(TASKS, b) }),
  '/api/work': async b => ({ chat: works.judge(WORK, shown, b) }),
  '/api/work/fix': async ({ file, note, ui }) => { // his notes go back to whoever made the file, in the same chat when it is known
    if (!String(note || '').trim()) throw new Error('اكتب شو بدك يتعدّل');
    const w = workList().find(x => x.file === file); if (!w) throw new Error('الملف مش موجود');
    const known = w.chat && meta[w.chat] ? w.chat : null, project = projectNames().find(p => p.slug === w.project || p.name === w.project);
    const r = await say({ chat: known, agent: known ? undefined : w.role || undefined, ui, text: `${ui === 'en' ? 'Please change this file' : 'عدّل على هالملف'}: work/${file}\n${String(note).trim()}`, refs: project ? [{ kind: '#', id: project.name }] : [] });
    works.judge(WORK, shown, { file, verdict: 'fix', note }); return r; },
  '/api/phone': async b => { if (b.op === 'setup') await phone.setup(b.token); else if (b.op === 'code') phone.newCode(); else if (b.op === 'off') phone.off(); else if (b.op === 'prefs') phone.prefs(b); else if (b.op === 'test') await phone.test(); else throw new Error('bad op'); return phone.view(); },
  '/api/decision/undo': async b => { undoDecision(b); return { decisions: parseDecisions() }; },
  '/api/decision': async b => { addDecision(b); return { decisions: parseDecisions() }; },
};

const server = http.createServer(async (req, res) => {
  const json = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  try {
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('Referrer-Policy', 'no-referrer');
    // Only this page may talk to the server: blocks other websites and DNS rebinding.
    if (!HOSTS.includes(req.headers.host)) return json(403, { error: 'forbidden' });
    if (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']) && req.url !== '/') return json(403, { error: 'forbidden' });
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === 'POST') {
      if (req.headers.origin !== `http://${req.headers.host}` || !/^application\/json/.test(req.headers['content-type'] || '')) return json(403, { error: 'forbidden' });
      const h = Object.hasOwn(POST, url.pathname) && POST[url.pathname];
      return h ? json(200, await h(await body(req))) : json(404, { error: 'not found' });
    }
    if (req.method !== 'GET') return json(405, { error: 'method' });
    if (url.pathname === '/api/today') return json(200, { ...await todayData(), tasks: tasks(TASKS) });
    if (url.pathname === '/api/works') return json(200, { works: workList() });
    if (url.pathname === '/api/usage') return json(200, await usagePlaces());
    if (url.pathname === '/api/limits') return json(200, { limits: await planLimits() });
    if (url.pathname === '/api/music') return json(200, { music: music().map(({ file, ...x }) => x) });
    if (url.pathname === '/api/phone') return json(200, phone.view());
    if (url.pathname === '/file' || url.pathname === '/song') {
      const f = url.pathname === '/file' ? works.resolve(WORK, url.searchParams.get('p')) : songFile(url.searchParams.get('id'));
      return f ? works.sendFile(req, res, f) : json(404, { error: 'not found' });
    }
    if (url.pathname === '/api/names') return json(200, { names: projectNames() });
    if (url.pathname === '/api/state') return json(200, { lead, owner: CONFIG.owner ? OWNER : '', ideas: Array.isArray(CONFIG.ideas) ? CONFIG.ideas.map(String).slice(0, 3) : [], team: team(), names: projectNames(), decisions: parseDecisions(), manager: managerDecisions(path.join(DATA, 'manager.json')).slice(-15), sessions: await sessions() });
    if (url.pathname === '/api/projects') return json(200, { projects: await liveProjects(url.searchParams.has('fresh')) });
    if (url.pathname === '/api/chat') {
      const id = url.searchParams.get('id') || '';
      if (!/^[0-9a-f-]{36}$/.test(id)) return json(400, { error: 'bad id' });
      return json(200, view(await getChat(id)));
    }
    if (url.pathname === '/api/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(': hi\n\n'); clients.add(res);
      const beat = setInterval(() => res.write(': beat\n\n'), 25000);
      return req.on('close', () => { clearInterval(beat); clients.delete(res); });
    }
    const f = Object.hasOwn(STATIC, url.pathname) && STATIC[url.pathname];
    if (!f) return json(404, { error: 'not found' });
    if (url.pathname === '/') { // the language is written in the page itself, so it never flashes in the wrong one
      const lang = /(?:^|;\s*)ui=(ar|en)\b/.exec(req.headers.cookie || '')?.[1] || UI;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Security-Policy': CSP });
      return res.end(lang === 'en' ? englishPage(read(f[0])) : read(f[0]));
    }
    res.writeHead(200, { 'Content-Type': `${f[1]}; charset=utf-8`, 'Cache-Control': 'no-cache',
      'Content-Security-Policy': CSP });
    fs.createReadStream(f[0]).on('error', () => res.end()).pipe(res);
  } catch (e) { log('http', req.url, e.message); if (!res.headersSent) json(400, { error: e.message }); else res.end(); }
});
server.on('error', e => { log('server', e.code, e.message); process.exit(e.code === 'EADDRINUSE' ? 0 : 1); });
server.listen(PORT, '127.0.0.1', () => { log('started on', PORT); console.log(`http://localhost:${PORT}`); });
