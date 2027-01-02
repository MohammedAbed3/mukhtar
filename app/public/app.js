import { marked } from '/marked.js';
import { people, refs, chips, attach, insert } from '/mentions.js';
import { videoBar } from '/videobar.js';
import DOMPurify from '/purify.js';
import { LOOK, lookOf, portrait } from '/look.js';
import { T, EN, LOCALE, COMMA, count } from '/i18n.js';
import { createPages } from '/pages.js';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const api = async (url, body) => {
  const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json(); if (!r.ok) throw new Error(T(String(j.error || r.status))); return j;
};
const S = { chat: null, team: [], decisions: [], sessions: [], projects: [], names: [], running: new Map() };
const mentionable = () => people(S.team, S.names);
const empty = (agent = null) => ({ id: null, agent, msgs: [], live: '', status: 'idle', asks: [], agents: [], own: true });
S.chat = empty();
const nameOf = id => lookOf(id).name;
const tools = { Read: T('قراءة ملف'), Glob: T('بحث عن ملفات'), Grep: T('بحث داخل الملفات'), Edit: T('تعديل ملف'), Write: T('كتابة ملف'), Bash: T('تشغيل أمر'), PowerShell: T('تشغيل أمر'), Skill: T('استخدام مهارة'), WebSearch: T('بحث على الإنترنت'), WebFetch: T('فتح صفحة إنترنت') };
const toolName = p => p.agent ? T`تكليف ${nameOf(p.agent)}` : tools[p.name] || p.name;

DOMPurify.addHook('afterSanitizeAttributes', n => {
  if (n.tagName !== 'A') return;
  if (/^https?:/.test(n.getAttribute('href') || '')) { n.target = '_blank'; n.rel = 'noopener noreferrer'; }
  else { n.title = n.getAttribute('href') || ''; n.removeAttribute('href'); }
});
const md = text => { const d = el('div'); d.dir = 'auto'; d.innerHTML = DOMPurify.sanitize(marked.parse(text, { breaks: true }), { FORBID_TAGS: ['style', 'form', 'img'], FORBID_ATTR: ['style'] }); return d; };

// Cross-stitch: one stitch per week, darker with more work.
const NS = 'http://www.w3.org/2000/svg';
function stitches(grid, colors, label) {
  const svg = document.createElementNS(NS, 'svg'), w = grid[0].length * 14, h = grid.length * 14;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('class', 'stitch');
  label ? (svg.setAttribute('role', 'img'), svg.setAttribute('aria-label', label)) : svg.setAttribute('aria-hidden', 'true');
  grid.forEach((row, y) => [...row].forEach((v, x) => {
    if (colors[v] == null) return;
    const p = document.createElementNS(NS, 'path'), a = x * 14 + 3, b = y * 14 + 3;
    p.setAttribute('d', `M${a} ${b}l8 8M${a + 8} ${b}l-8 8`); p.setAttribute('stroke', colors[v]); p.setAttribute('stroke-width', '3'); p.setAttribute('stroke-linecap', 'round'); svg.append(p);
  }));
  return svg;
}
const motif = () => stitches(['..r..', '.rgr.', 'rgbgr', '.rgr.', '..r..'], { r: '#c81e45', g: '#1b2150', b: '#dd9a1f' });

const turn = (box, cont) => el('div', { className: cont ? 'turn cont' : 'turn' }, portrait(S.chat.agent || 'assistant', 38), box);
function renderMsg(m) {
  if (m.role === 'user') return el('div', { className: 'userRow' }, el('div', { className: 'user', dir: 'auto' }, ...chips(m.parts[0].text, mentionable())));
  const box = el('div', { className: 'bot' }); let steps = [];
  const flush = () => { if (!steps.length) return;
    const d = el('details', { className: 'steps' }, el('summary', { textContent: steps.length === 1 ? toolName(steps[0]) : count(steps.length, ['', 'خطوتين', 'خطوات', 'خطوة'], 'step') }));
    for (const s of steps) d.append(el('div', { dir: 'auto', textContent: `${toolName(s)}${s.note ? `: ${s.note}` : ''}` }));
    box.append(d); steps = []; };
  for (const p of m.parts) { if (p.t === 'tool') steps.push(p); else { flush(); box.append(md(p.text)); } }
  flush(); return turn(box);
}
const nearEnd = () => $('log').scrollHeight - $('log').scrollTop - $('log').clientHeight < 120;
const toEnd = () => { $('log').scrollTop = $('log').scrollHeight; };
let liveBox;
function renderLog() {
  const c = S.chat, log = $('log'); log.replaceChildren(); liveBox = null;
  if (!c.msgs.length) {
    const ideas = c.agent ? [] : S.ideas?.length ? S.ideas : [T('وين واصلين بكل المشاريع؟'), T('رتّبلي أولويات الأسبوع'), T('شو لازم أعمل اليوم؟')];
    const now = S.decisions.slice(-3);
    log.append(el('div', { className: 'home' }, el('div', { className: 'crew' }, ...(c.agent ? [portrait(c.agent, 84)] : Object.keys(LOOK).map(id => portrait(id, 42)))),
      el('h2', { textContent: c.agent ? T`محادثة مع ${nameOf(c.agent)}` : T`أهلاً${S.owner ? ' ' + S.owner : ''}، شو عنا اليوم؟` }),
      el('p', { textContent: c.agent ? T(S.team.find(a => a.id === c.agent)?.role || '') : T('اطلب أي إشي، وأنا بشتغل عليه أو بوزّعه على الفريق.') }),
      ideas.length && el('div', { className: 'ideas' }, ...ideas.map(t => el('button', { type: 'button', onclick: () => say(t) }, motif(), el('span', { textContent: t })))),
      !c.agent && now.length && el('div', { className: 'now' }, el('h3', { textContent: T('آخر قراراتك') }), ...now.map(d => el('p', {}, el('b', { textContent: d.project }), el('span', { textContent: d.decision }))))));
  }
  for (const m of c.msgs) log.append(renderMsg(m));
  renderLive(); if (c.msgs.length) toEnd(); else $('log').scrollTop = 0;
}
let frame;
function renderLive() {
  const c = S.chat; liveBox?.remove(); liveBox = null;
  if (c.status !== 'busy') return;
  const box = el('div', { className: 'bot' });
  if (c.live) box.append(md(c.live));
  box.append(el('p', { className: 'steps working', textContent: c.asks.length ? T('بستنى جوابك') : T('شغال') }));
  liveBox = turn(box, c.msgs.at(-1)?.role === 'assistant');
  $('log').append(liveBox);
}
// The checks a finished piece of work goes through: maker, legal, reviewer, oversight, you.
const REVIEWED = ['social-video', 'social-designer', 'ux-designer', 'marketing', 'legal', 'accounting']; let rev;
const STATE = { done: T('خلص'), on: T('شغال'), wait: T('بستنى دوره') };
function renderRoute() {
  const l = S.chat.route || [], box = $('route'); box.hidden = !l.length; if (!l.length) return;
  const all = l.every(s => s.state === 'done'), busy = S.chat.status === 'busy', on = l.some(s => s.state === 'on');
  box.replaceChildren(...[{ id: S.chat.agent, state: busy && !on && !all ? 'on' : 'done' }, ...l].map(s => { const li = el('li', { className: s.state, title: STATE[s.state] }, portrait(s.id, 26), el('span', { textContent: nameOf(s.id) })); li.setAttribute('aria-label', `${nameOf(s.id)}: ${STATE[s.state]}`); return li; }), el('li', { className: all && !busy ? 'on' : 'wait' }, el('span', { textContent: T('إلك') })));
}
function renderBar() {
  const c = S.chat, s = S.sessions.find(x => x.id === c.id);
  $('title').textContent = c.id ? s?.title || T('محادثة') : T('محادثة جديدة');
  $('running').textContent = c.agents.length ? T`شغالين: ${c.agents.map(a => nameOf(a.type)).join(COMMA)}` : c.agent ? T`مع ${nameOf(c.agent)}` : '';
  $('withFace').replaceChildren(portrait(c.agent || 'assistant', 42));
  $('whoWrap').hidden = !!c.id; $('who').value = c.agent || ''; $('stop').hidden = c.status !== 'busy';
  $('revWrap').hidden = !(c.id ? c.reviewable : REVIEWED.includes(c.agent)); if (c.id || !$('revWrap').hidden && rev !== c) { $('rev').value = c.review || 'full'; rev = c; }
  renderRoute(); videoTools();
  $('text').placeholder = c.id && !c.own ? T('كمّل بنسخة من هالمحادثة…') : T('اكتب طلبك…');
}
// Characters that hide or turn around text are shown by their code.
const plainly = s => s.replace(/[^\P{C}\n\t\r]|[\u2028\u2029\u2800\u3164\u115F\u1160\uFFA0]/gu, c => `‹U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}›`);
const leftToYou = (id, why) => { const b = document.querySelector(`.ask[data-id="${id}"]`); if (!b) return; b.querySelector('.judge')?.remove(); b.prepend(el('p', { className: 'judge', dir: 'auto', textContent: T`المختار تركها إلك: ${why}` })); };
function renderLead() { const b = $('lead'); b.setAttribute('aria-checked', String(!!S.lead)); $('leadHint').textContent = S.lead ? T('بقرر فوراً. النشر والدفع والحذف إلك.') : T('بيستناك 10 دقايق قبل ما يقرر.'); }
$('lead').onclick = async () => { const on = !S.lead; try { await api('/api/lead', { on }); S.lead = on; renderLead(); toast(on ? T('المختار صار يقرر عنك. كل قرار بتلاقيه بصفحة المشاريع.') : T('رجعت القرارات تستناك.')); } catch (e) { toast(e.message); } };
const judging = id => { const b = document.querySelector(`.ask[data-id="${id}"]`); if (b && !b.querySelector('.judge')) b.prepend(el('p', { className: 'judge', textContent: S.lead ? T('المختار بقرر فيها هلقيت. بتقدر تجاوب قبله.') : T('ما رديت، فالمختار بقيّمها هلقيت. بتقدر تجاوب قبله.') })); };
function renderAsks() {
  $('asks').replaceChildren(...S.chat.asks.map(a => {
    const answer = async b => { box.querySelectorAll('button').forEach(x => x.disabled = true); try { await api('/api/answer', { chat: S.chat.id, id: a.id, ...b }); } catch (e) { fail(e); } };
    const box = el('div', { className: 'ask' }); box.dataset.id = a.id; if (a.judging) queueMicrotask(() => judging(a.id)); else if (a.left) queueMicrotask(() => leftToYou(a.id, a.left));
    if (a.questions) {
      box.append(el('h3', { textContent: T('بدي رأيك') }));
      a.questions.forEach((q, i) => { const f = el('fieldset', {}, el('legend', { dir: 'auto', textContent: q.question }));
        for (const o of q.options) f.append(el('label', {}, el('input', { type: q.multiSelect ? 'checkbox' : 'radio', name: a.id + i, value: o.label }), ' ' + o.label), el('small', { textContent: o.description || '' }));
        f.append(el('input', { type: 'text', placeholder: T('أو اكتب جوابك'), ariaLabel: T('جواب ثاني') })); box.append(f); });
      box.append(el('div', { className: 'acts' }, el('button', { className: 'yes', textContent: T('ابعت الجواب'), onclick: () => {
        const answers = {}; box.querySelectorAll('fieldset').forEach((f, i) => { const v = [...f.querySelectorAll('input:checked')].map(x => x.value), t = f.querySelector('input[type=text]').value.trim(); if (t) v.push(t); if (v.length) answers[a.questions[i].question] = v.join(', '); });
        if (Object.keys(answers).length === a.questions.length) answer({ allow: true, answers }); else fail(new Error(T('جاوب على كل الأسئلة أول.')));
      } }), el('button', { textContent: T('تجاهل السؤال'), onclick: () => answer({ allow: false }) })));
      return box;
    }
    box.append(...[el('h3', { textContent: T`موافق على: ${tools[a.tool] || a.tool}؟` }), a.note && el('p', { dir: 'auto', textContent: plainly(a.note) }), a.fromAgent && el('p', { textContent: T('الطلب من واحد من الفريق.') }), el('pre', { textContent: plainly(a.detail) })].filter(Boolean));
    box.append(el('div', { className: 'acts' }, el('button', { className: 'yes', textContent: T('موافق'), onclick: () => answer({ allow: true }) }),
      a.canAlways && el('button', { textContent: T('موافق، ولا تسأل عن مثله بهالمحادثة'), onclick: () => answer({ allow: true, always: true }) }),
      el('button', { className: 'no', textContent: T('مرفوض'), onclick: () => answer({ allow: false }) })));
    return box;
  }));
}
const renderChat = () => { renderLog(); renderBar(); renderAsks(); renderSessions(); };
const when = t => { const d = new Date(t), now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-GB'); };
function renderSessions() {
  $('sessions').replaceChildren(...S.sessions.map(s => { const b = el('button', { onclick: () => open(s.id) }, portrait(s.agent || 'assistant', 34), el('div', {}, el('b', { dir: 'auto', textContent: s.title, title: s.title }),
    s.asks ? el('small', { className: 'wait', textContent: T('بستنى موافقتك') }) : el('small', { textContent: s.status === 'busy' ? T('شغال') : `${when(s.at)}${s.agent ? ` · ${nameOf(s.agent)}` : s.own ? '' : ' · VS Code'}` })));
    if (s.id === S.chat.id) b.setAttribute('aria-current', 'true'); return el('li', {}, b); }));
}
// Who is working now: agents the assistant sent out, and chats opened directly with someone.
let office = null, picked = null;
function working() {
  const on = {};
  for (const x of S.sessions) if (x.status === 'busy' || x.asks) { const id = x.agent || 'assistant'; on[id] = { note: x.title, chat: x.id, wait: !!on[id]?.wait || x.asks > 0 }; }
  for (const [chat, list] of S.running) for (const a of list) on[a.type] ??= { note: a.note, chat };
  return on;
}
function renderTeam() {
  const on = working(), ids = ['assistant', ...S.team.map(a => a.id)], n = Object.keys(on).length, badge = $('busyAgents');
  badge.hidden = !n; badge.textContent = n;
  $('teamHint').textContent = n ? T`شغالين هلقيت: ${Object.keys(on).map(nameOf).join(COMMA)}.` : T('الكل فاضي. اختار واحد واحكي معه، أو اسحب المكتب عشان تلفّه.');
  office?.update(ids, on, picked);
  const role = id => id === 'assistant' ? T('بيستلم طلبك، بوزّعه على الفريق، وبيرجعلك بالنتيجة.') : T(S.team.find(a => a.id === id)?.role || '');
  const talk = id => fresh(id === 'assistant' ? null : id);
  if (!$('tlist').hidden) $('tlist').replaceChildren(...ids.map(id => el('li', {}, portrait(id, 46), el('div', {}, el('b', { textContent: nameOf(id) }), el('br'), role(id)), el('button', { textContent: T('احكي معه'), onclick: () => talk(id) }))));
  const card = $('card'); card.hidden = !picked; if (!picked) return;
  const job = on[picked], limited = S.team.find(a => a.id === picked)?.edits === false;
  card.replaceChildren(...[el('div', { className: 'who' }, portrait(picked, 54), el('h3', { textContent: nameOf(picked) })), el('p', { textContent: role(picked) }),
    limited && el('p', { className: 'none', textContent: T('قراءة وتقارير بس، بدون تعديل ملفات.') }), job && el('p', { className: 'job', dir: 'auto', textContent: `${job.wait ? T('بستنى موافقتك') : T('شغال')}: ${job.note}` }),
    el('div', { className: 'acts' }, job ? el('button', { textContent: T('افتح الشغل'), onclick: () => open(job.chat) }) : el('button', { textContent: T('ابدأ محادثة'), onclick: () => talk(picked) }), el('button', { textContent: T('سكّر'), onclick: () => pick(null) }))].filter(Boolean));
}
const pick = id => { picked = id; renderTeam(); };
async function showOffice() {
  if (!office && $('tlist').hidden) try { const m = await import('/office.js'); office ??= m.createOffice($('office'), { onPick: pick }); }
  catch (e) { console.warn('office', e); $('office').hidden = true; $('tlist').hidden = false; } // no 3D on this device: plain list
  renderTeam(); if (!$('team').hidden) office?.start();
}

// ---------- projects ----------
const base = n => n.split(' (')[0].trim();
const icon = d => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const CHOICES = [['go', T('نكمّل'), 'نكمّل', 'M7 5l12 7-12 7z'], ['hold', T('نأجّل'), 'مؤجّل', 'M8 5v14M16 5v14'], ['stop', T('نوقف'), 'نوقف', 'M6 6h12v12H6z']];
const LABEL = { go: T('مكمّلين'), hold: T('مؤجّل'), stop: T('موقّف'), none: T('بدون قرار') };
const stateOf = t => !t ? 'none' : /نوقف|ملغ/.test(t) ? 'stop' : /مؤج|متوقف|سنرجع|لاحق/.test(t) ? 'hold' : 'go';
const decisionOf = p => S.decisions.findLast(d => base(d.project) === base(p.name));
const day = d => d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' });
function ago(date) { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date + 'T00:00')) / 864e5); if (Number.isNaN(n)) return date;
  if (EN) return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 14 ? `${n} days ago` : n < 60 ? `${Math.round(n / 7)} weeks ago` : `${Math.round(n / 30)} months ago`;
  return n <= 0 ? T('اليوم') : n === 1 ? T('مبارح') : n === 2 ? T('قبل يومين') : n < 11 ? T`قبل ${n} أيام` : n < 60 ? T`قبل ${Math.round(n / 7) === 2 ? T('أسبوعين') : Math.round(n / 7) < 3 ? T('أسبوع ونص') : Math.round(n / 7) + T(' أسابيع')}` : T`قبل ${Math.round(n / 30) === 2 ? T('شهرين') : Math.round(n / 30) + T(' شهور')}`; }
const times = n => count(n, ['تعديل واحد', 'تعديلين', 'تعديلات', 'تعديل'], 'change');
const weekRange = (i, n) => { const end = new Date(Date.now() - (n - 1 - i) * 6048e5), start = new Date(end - 6 * 864e5); return `${day(start)} – ${day(end)}`; };

const tip = $('tip');
function showTip(node, title, text) {
  tip.replaceChildren(el('b', { textContent: text }), el('span', { textContent: title })); tip.className = 'on';
  const r = node.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = r.top - tip.offsetHeight - 8 + 'px';
}
const hideTip = () => { tip.className = ''; };

// One bar per week, oldest on the right as Arabic reads. Height = number of saved changes (git commits).
function activity(p) {
  if (!p.weeks) return el('div', { className: 'act quiet' }, el('b', { textContent: p.missing ? T('المجلد مش موجود') : T`آخر تعديل ${ago(p.last)}` }), el('span', { textContent: p.missing ? T('انتقل أو انحذف من مكانه.') : T('الرسم الأسبوعي بيظهر للمشاريع المربوطة بـ Git بس.') }));
  const n = p.weeks.length, max = Math.max(...p.weeks), total = p.weeks.reduce((a, b) => a + b, 0), active = p.weeks.filter(Boolean).length;
  const head = total ? T`${times(total)} بآخر 4 شهور` : T('ما في شغل بآخر 4 شهور');
  const bars = el('div', { className: 'bars', role: 'img', ariaLabel: T`${head}، موزّعة على ${active} من ${n} أسبوع` });
  p.weeks.forEach((v, i) => { const fill = el('i', { className: v ? '' : 'zero' }); fill.style.height = v ? Math.max(10, v / max * 100) + '%' : '3px'; fill.style.setProperty('--i', i);
    const slot = el('span', {}, fill); slot.onmouseenter = () => showTip(slot, weekRange(i, n), v ? times(v) : T('بدون شغل')); slot.onmouseleave = hideTip; bars.append(slot); });
  return el('div', { className: 'act' }, el('b', { textContent: head }), bars, el('div', { className: 'axis' }, el('span', { textContent: T('قبل 4 شهور') }), el('span', { textContent: T('هالأسبوع') })));
}

function identity(p) {
  const c = S.names.find(n => n.name === base(p.name)); if (!c?.card) return null;
  const sw = el('span', { className: 'sw' }); for (const x of c.colors) { const i = el('i'); i.style.background = x; sw.append(i); }
  return el('p', { className: 'ident' }, sw, el('a', { href: encodeURI('vscode://file/' + c.file.replaceAll('\\', '/')), textContent: T('ملف الهوية البصرية') }), c.old && el('span', { className: 'old', textContent: T('الشكل تغيّر بعده') }));
}

function card(p) {
  const d = decisionOf(p), st = stateOf(d?.decision), about = p.name.match(/\((.*)\)/)?.[1];
  const box = el('article', { className: `proj ${st}` }); box.dataset.name = p.name;
  const info = el('div', { className: 'info' }, el('div', { className: 'name' }, el('h4', { textContent: base(p.name) }), el('span', { className: `pill ${st}`, textContent: /أولوية/.test(d?.decision || '') ? T('الأولوية هلقيت') : LABEL[st] })),
    about && el('p', { className: 'about', textContent: about }),
    el('p', { className: 'facts' }, T`آخر شغل ${ago(p.last)}`, p.dirty ? el('span', { className: 'warn', textContent: T`${times(p.dirty)} لسا ما انحفظت بـ Git` }) : null));
  const choose = el('div', { className: 'choose', role: 'group', ariaLabel: T`قرارك على ${base(p.name)}` }, ...CHOICES.map(([k, text, value, path]) => { const b = el('button', { type: 'button', className: k, onclick: () => decide(p, k, value, text) }, icon(path), text); b.setAttribute('aria-pressed', k === st); return b; }));
  const more = el('details', { className: 'more' }, el('summary', { textContent: T('التفاصيل') }), el('div', {}, el('p', { dir: 'auto', textContent: p.note }), d && el('p', { textContent: T`قرارك (${d.date}): ${d.decision}. ${d.why}` }), identity(p), p.dir && el('p', { className: 'path', dir: 'ltr', textContent: p.dir + (p.branch ? `  (${p.branch})` : '') }),
    p.weeks?.some(Boolean) && el('table', {}, el('caption', { textContent: T('التعديلات كل أسبوع') }), ...p.weeks.map((v, i) => v && el('tr', {}, el('td', { textContent: weekRange(i, p.weeks.length) }), el('td', { textContent: times(v) }))).reverse())));
  const links = el('div', { className: 'links' }, el('button', { type: 'button', textContent: T('اسأل المختار عنه'), onclick: () => { fresh(); $('text').value = T`شو وضع مشروع ${base(p.name)}، وشو الخطوة الجاية فيه؟`; grow(); } }),
    !p.missing && p.dir && el('a', { href: encodeURI('vscode://file/' + p.dir.replaceAll('\\', '/')), textContent: T('افتحه بـ VS Code') }));
  box.append(info, activity(p), el('div', { className: 'side' }, choose, links), more); return box;
}

let filter = 'all', toastTimer;
function toast(text, undo) { const t = $('toast'); t.replaceChildren(el('span', { textContent: text }), ...(undo ? [el('button', { type: 'button', textContent: T('تراجع'), onclick: () => { t.className = ''; undo(); } })] : [])); t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 7000); }
function refreshCard(p) { const old = [...document.querySelectorAll('.proj')].find(x => x.dataset.name === p.name), open = old?.querySelector('details').open; if (!old) return; const c = card(p); c.querySelector('details').open = open; old.replaceWith(c); renderFilters(); renderDecisions(); }
async function decide(p, key, value, text) {
  if (stateOf(decisionOf(p)?.decision) === key) return toast(T`${base(p.name)}: القرار الحالي أصلاً "${text}".`);
  try { S.decisions = (await api('/api/decision', { project: p.name, decision: value })).decisions; refreshCard(p); [...document.querySelectorAll('.proj')].find(x => x.dataset.name === p.name)?.querySelector(`.choose .${key}`)?.focus({ preventScroll: true });
    toast(T`انحفظ قرارك: ${base(p.name)}، ${text}.`, async () => { try { S.decisions = (await api('/api/decision/undo', { project: p.name, decision: value })).decisions; refreshCard(p); toast(T('رجع القرار السابق.')); } catch (e) { toast(T`ما قدرت أتراجع: ${e.message}`); } }); }
  catch (e) { toast(T`ما انحفظ القرار: ${e.message}`); }
}
function renderFilters() {
  const count = { all: S.projects.length, go: 0, hold: 0, stop: 0, none: 0 }; for (const p of S.projects) count[stateOf(decisionOf(p)?.decision)]++;
  $('filters').replaceChildren(...[['all', T('الكل')], ...Object.entries(LABEL)].map(([k, t]) => { const b = el('button', { type: 'button', onclick: () => { filter = k; renderProjects(); } }, t, el('span', { textContent: count[k] })); b.setAttribute('aria-pressed', k === filter); return b; }));
  const late = S.projects.filter(p => p.dirty).length;
  $('psum').textContent = T`عدد المشاريع: ${S.projects.length}${late ? T`، منهم ${late} فيهم شغل لسا ما انحفظ بـ Git` : ''}. العمود الأطول يعني أسبوع فيه شغل أكثر.`;
}
const VERDICT = { approve: ['go', T('وافق')], deny: ['stop', T('رفض')], wait: ['hold', T('تركها إلك')] };
const renderManager = () => { const l = S.manager || []; $('managerBox').hidden = !l.length; $('manager').replaceChildren(...l.toReversed().map(d => el('div', { className: 'dec' }, el('span', { textContent: when(Date.parse(d.at)) }), el('b', { dir: 'auto', textContent: d.what }),
  el('span', {}, el('span', { className: `pill ${VERDICT[d.verdict][0]}`, textContent: VERDICT[d.verdict][1] }), ` ${d.why}${d.undo ? T` للتراجع: ${d.undo}` : ''}`)))); };
const renderDecisions = () => $('decisions').replaceChildren(...S.decisions.toReversed().slice(0, 12).map(d => el('div', { className: 'dec' }, el('span', { textContent: d.date }), el('b', { textContent: base(d.project) }), el('span', {}, el('span', { className: `pill ${stateOf(d.decision)}`, textContent: LABEL[stateOf(d.decision)] }), ` ${d.decision}`))));
const seen = new IntersectionObserver(list => { let k = 0; for (const x of list) if (x.isIntersecting) { x.target.style.setProperty('--d', Math.min(k++, 4) * 70 + 'ms'); x.target.classList.replace('wait', 'in'); seen.unobserve(x.target); } }, { rootMargin: '0px 0px -6% 0px' });
function renderProjects(animate) {
  const out = []; let group; seen.disconnect(); renderFilters();
  for (const p of S.projects) {
    if (filter !== 'all' && stateOf(decisionOf(p)?.decision) !== filter) continue;
    if (p.group !== group) out.push(el('h3', { textContent: group = p.group }));
    const c = card(p); if (animate) { c.classList.add('wait'); seen.observe(c); } out.push(c);
  }
  $('plist').replaceChildren(...(out.length ? out : [el('p', { className: 'nothing', textContent: T('ما في مشاريع بهالحالة.') })])); renderDecisions();
}
async function loadProjects(force) {
  const first = !S.projects.length; $('refresh').disabled = true; $('refresh').classList.add('spin');
  if (first) $('plist').replaceChildren(...[1, 2, 3].map(() => el('div', { className: 'ghost' })));
  try { S.projects = (await api('/api/projects' + (force ? '?fresh' : ''))).projects; renderProjects(first); if (force) toast(T('تحدّثت الأرقام.')); }
  catch (e) { first ? $('plist').replaceChildren(el('p', { className: 'nothing', textContent: T`ما قدرت أفحص المشاريع: ${e.message}. جرّب "حدّث الأرقام".` })) : toast(T`ما قدرت أحدّث: ${e.message}`); }
  $('refresh').disabled = false; $('refresh').classList.remove('spin');
}
$('projects').addEventListener('scroll', () => { hideTip(); $('projects').classList.toggle('down', $('projects').scrollTop > 70); }, { passive: true });
$('helpBtn').onclick = () => $('help').showModal(); $('helpClose').onclick = () => $('help').close(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };

const fail = e => { $('error').hidden = !e; $('error').textContent = e ? e.message : ''; };
async function state() { Object.assign(S, await api('/api/state')); if ($('who').options.length < 2) $('who').replaceChildren(new Option(T('المختار'), ''), ...S.team.map(a => new Option(nameOf(a.id), a.id))); renderLead(); renderSessions(); renderManager(); renderTeam(); renderBar(); if (!S.chat.msgs.length && S.chat.status === 'idle') renderLog(); }
// A refresh stays where the owner was: the page, its filters (pages.js) and how far down.
const TABS = ['today', 'chat', 'projects', 'works', 'team', 'usage'], keep = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
addEventListener('pagehide', () => { const t = TABS.find(s => !$(s).hidden); if (t) keep('place', { tab: t, top: $(t).scrollTop }); });
function comeBack({ tab: t, top }) { tab(t); if (!top) return; const box = $(t), until = Date.now() + 6000; let stop = false; for (const e of ['wheel', 'pointerdown', 'keydown']) addEventListener(e, () => { stop = true; }, { once: true });
  (function go() { if (stop || box.hidden) return; box.scrollTop = top; if (Math.abs(box.scrollTop - top) > 2 && Date.now() < until) setTimeout(go, 150); })(); }
function tab(t) { for (const s of TABS) $(s).hidden = s !== t; document.querySelectorAll('nav button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (t === 'projects') state().then(() => loadProjects()); pages.show(t); t === 'team' ? showOffice() : office?.stop(); }
let opening = 0;
async function open(id) { const n = ++opening; tab('chat'); fail(); try { const c = await api('/api/chat?id=' + id); if (n !== opening) return; S.chat = c; history.replaceState(null, '', '#' + id); renderChat(); } catch (e) { fail(new Error(T`ما قدرت أفتح المحادثة: ${e.message}`)); } }
function fresh(agent = null) { opening++; S.chat = empty(agent); history.replaceState(null, '', '/'); tab('chat'); fail(); renderChat(); $('text').focus(); }
let sending = false;
async function say(text) {
  text = text.trim(); if (!text || sending) return; sending = true; fail();
  try { const { id } = await api('/api/say', { chat: S.chat.id, text, agent: S.chat.agent || undefined, refs: refs(text, mentionable()), video: video.value(), ui: EN ? 'en' : 'ar', review: $('revWrap').hidden ? undefined : $('rev').value }); $('text').value = ''; grow(); await open(id); await state(); }
  catch (e) { fail(new Error(T`ما انبعثت الرسالة: ${e.message}`)); } finally { sending = false; }
}
const marks = kind => refs($('text').value, mentionable()).filter(r => r.kind === kind).map(r => r.id);
const video = videoBar($('vbar'), $('vmenu'), { projects: () => S.names, text: () => marks('#'), music: async () => S.music ??= (await api('/api/music')).music });
const videoTools = () => video.show(S.chat, S.chat.agent === 'social-video' || marks('@').includes('social-video'));
// The look may change while this page stays open: read the projects again on return, and when one is called.
let readAt = 0, called = '';
async function again() { if (Date.now() - readAt < 3000) return; readAt = Date.now(); try { S.names = (await api('/api/names')).names; video.refresh(); } catch {} }
addEventListener('focus', again); $('vbar').addEventListener('pointerdown', again);
$('text').addEventListener('input', () => { const now = marks('#').join(); if (now && now !== called) { readAt = 0; again(); } called = now; });
const grow = () => { $('text').style.height = 'auto'; $('text').style.height = $('text').scrollHeight + 2 + 'px'; };

const pages = createPages({ $, el, api, portrait, nameOf, toast, when, base, open, fresh, tab, S });

let es, lost = false;
function listen() {
  es = new EventSource('/api/events');
  es.onopen = () => { $('link').textContent = ''; if (lost) { lost = false; state(); if (S.chat.id) open(S.chat.id); } };
  es.onerror = () => { lost = true; $('link').textContent = T('انقطع الاتصال بالبرنامج، بحاول أرجع…'); };
  es.onmessage = ev => {
    const e = JSON.parse(ev.data), c = S.chat, mine = e.chat === c.id;
    if (e.type === 'agents') { e.agents.length ? S.running.set(e.chat, e.agents) : S.running.delete(e.chat); renderTeam(); if (mine) { c.agents = e.agents; renderBar(); } return; }
    if (['status', 'ask', 'answered'].includes(e.type)) { state(); pages.changed(e.type); }
    if (e.type === 'ask' && document.hidden) document.title = T('بستنى موافقتك');
    if (e.type === 'lead') { S.lead = e.on; return renderLead(); }
    if (e.type === 'manager') return void state();
    if (!mine) return;
    if (e.type === 'route') { c.route = e.steps; return renderRoute(); }
    if (e.type === 'left') { const a = c.asks.find(a => a.id === e.id); if (a) Object.assign(a, { judging: false, left: e.why }); return leftToYou(e.id, e.why); }
    if (e.type === 'judging') { const a = c.asks.find(a => a.id === e.id); if (a) a.judging = true; return judging(e.id); }
    const stick = nearEnd();
    if (e.type === 'delta') { c.live += e.text; c.status = 'busy'; if (!frame) frame = requestAnimationFrame(() => { frame = 0; const s = nearEnd(); renderLive(); if (s) toEnd(); }); return; }
    if (e.type === 'last') { c.live = ''; const had = c.msgs.length; c.msgs[e.count - 1] = e.msg; liveBox?.remove(); if (had >= e.count) $('log').lastElementChild.remove(); const row = renderMsg(e.msg); if (had < e.count) row.classList.add('pop'); $('log').append(row); renderLive(); }
    if (e.type === 'status') { c.status = e.status; if (e.status === 'idle') c.live = ''; if (e.error) fail(new Error(e.error)); renderLive(); renderBar(); }
    if (e.type === 'ask') { c.asks.push(e.ask); renderAsks(); renderLive(); }
    if (e.type === 'answered') { c.asks = c.asks.filter(a => a.id !== e.id); renderAsks(); renderLive(); }
    if (stick) toEnd();
  };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = T('المختار'); });
document.querySelectorAll('nav button').forEach(b => b.onclick = () => tab(b.dataset.tab));
$('new').onclick = () => fresh(); $('refresh').onclick = () => loadProjects(true);
$('who').onchange = e => fresh(e.target.value || null);
$('stop').onclick = () => api('/api/stop', { chat: S.chat.id }).catch(fail);
$('composer').onsubmit = e => { e.preventDefault(); say($('text').value); };
$('text').oninput = () => { grow(); videoTools(); };
const menuKey = attach($('text'), $('mentions'), mentionable);
$('atBtn').onclick = () => insert($('text'), '@'); $('hashBtn').onclick = () => insert($('text'), '#');
$('text').onkeydown = e => { if (menuKey(e)) return; if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); say($('text').value); } };
renderChat(); listen();
state().then(() => { const id = location.hash.slice(1), was = keep('place'), back = was && was.tab !== 'chat' && TABS.includes(was.tab); if (/^[0-9a-f-]{36}$/.test(id)) open(id); else if (!back) pages.firstVisit(); else tab('chat'); if (back) comeBack(was); }).catch(fail);
