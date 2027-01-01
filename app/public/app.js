import { marked } from '/marked.js';
import { people, refs, chips, attach, insert } from '/mentions.js';
import { videoBar } from '/videobar.js';
import DOMPurify from '/purify.js';
import { LOOK, lookOf, portrait } from '/look.js';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const api = async (url, body) => {
  const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status); return j;
};
const S = { chat: null, team: [], decisions: [], sessions: [], projects: [], names: [], running: new Map() };
const mentionable = () => people(S.team, S.names);
const empty = (agent = null) => ({ id: null, agent, msgs: [], live: '', status: 'idle', asks: [], agents: [], own: true });
S.chat = empty();
const nameOf = id => lookOf(id).name;
const tools = { Read: 'قراءة ملف', Glob: 'بحث عن ملفات', Grep: 'بحث داخل الملفات', Edit: 'تعديل ملف', Write: 'كتابة ملف', Bash: 'تشغيل أمر', PowerShell: 'تشغيل أمر', Skill: 'استخدام مهارة', WebSearch: 'بحث على الإنترنت', WebFetch: 'فتح صفحة إنترنت' };
const toolName = p => p.agent ? `تكليف ${nameOf(p.agent)}` : tools[p.name] || p.name;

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
    const d = el('details', { className: 'steps' }, el('summary', { textContent: steps.length === 1 ? toolName(steps[0]) : `${steps.length} خطوات` }));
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
    const ideas = c.agent ? [] : ['وين واصلين بكل المشاريع؟', 'رتّبلي أولويات الأسبوع', 'شو لازم أعمل اليوم؟'];
    const now = S.decisions.slice(-3);
    log.append(el('div', { className: 'home' }, el('div', { className: 'crew' }, ...(c.agent ? [portrait(c.agent, 84)] : Object.keys(LOOK).map(id => portrait(id, 42)))),
      el('h2', { textContent: c.agent ? `محادثة مع ${nameOf(c.agent)}` : `أهلاً${S.owner ? ' ' + S.owner : ''}، شو عنا اليوم؟` }),
      el('p', { textContent: c.agent ? S.team.find(a => a.id === c.agent)?.role || '' : 'اطلب أي إشي، وأنا بشتغل عليه أو بوزّعه على الفريق.' }),
      ideas.length && el('div', { className: 'ideas' }, ...ideas.map(t => el('button', { type: 'button', onclick: () => say(t) }, motif(), el('span', { textContent: t })))),
      !c.agent && now.length && el('div', { className: 'now' }, el('h3', { textContent: 'آخر قراراتك' }), ...now.map(d => el('p', {}, el('b', { textContent: d.project }), el('span', { textContent: d.decision }))))));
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
  box.append(el('p', { className: 'steps working', textContent: c.asks.length ? 'بستنى جوابك' : 'شغال' }));
  liveBox = turn(box, c.msgs.at(-1)?.role === 'assistant');
  $('log').append(liveBox);
}
// The checks a finished piece of work goes through: maker, legal, reviewer, oversight, you.
const REVIEWED = ['social-video', 'social-designer', 'ux-designer', 'marketing', 'legal', 'accounting']; let rev;
const STATE = { done: 'خلص', on: 'شغال', wait: 'بستنى دوره' };
function renderRoute() {
  const l = S.chat.route || [], box = $('route'); box.hidden = !l.length; if (!l.length) return;
  const all = l.every(s => s.state === 'done'), busy = S.chat.status === 'busy', on = l.some(s => s.state === 'on');
  box.replaceChildren(...[{ id: S.chat.agent, state: busy && !on && !all ? 'on' : 'done' }, ...l].map(s => { const li = el('li', { className: s.state, title: STATE[s.state] }, portrait(s.id, 26), el('span', { textContent: nameOf(s.id) })); li.setAttribute('aria-label', `${nameOf(s.id)}: ${STATE[s.state]}`); return li; }), el('li', { className: all && !busy ? 'on' : 'wait' }, el('span', { textContent: 'إلك' })));
}
function renderBar() {
  const c = S.chat, s = S.sessions.find(x => x.id === c.id);
  $('title').textContent = c.id ? s?.title || 'محادثة' : 'محادثة جديدة';
  $('running').textContent = c.agents.length ? `شغالين: ${c.agents.map(a => nameOf(a.type)).join('، ')}` : c.agent ? `مع ${nameOf(c.agent)}` : '';
  $('withFace').replaceChildren(portrait(c.agent || 'assistant', 42));
  $('whoWrap').hidden = !!c.id; $('who').value = c.agent || ''; $('stop').hidden = c.status !== 'busy';
  $('revWrap').hidden = !(c.id ? c.reviewable : REVIEWED.includes(c.agent)); if (c.id || !$('revWrap').hidden && rev !== c) { $('rev').value = c.review || 'full'; rev = c; }
  renderRoute(); videoTools();
  $('text').placeholder = c.id && !c.own ? 'كمّل بنسخة من هالمحادثة…' : 'اكتب طلبك…';
}
const judging = id => { const b = document.querySelector(`.ask[data-id="${id}"]`); if (b && !b.querySelector('.judge')) b.prepend(el('p', { className: 'judge', textContent: 'ما رديت، فالمساعد بقيّمها هلقيت. بتقدر تجاوب قبله.' })); };
function renderAsks() {
  $('asks').replaceChildren(...S.chat.asks.map(a => {
    const answer = async b => { box.querySelectorAll('button').forEach(x => x.disabled = true); try { await api('/api/answer', { chat: S.chat.id, id: a.id, ...b }); } catch (e) { fail(e); } };
    const box = el('div', { className: 'ask' }); box.dataset.id = a.id; if (a.judging) queueMicrotask(() => judging(a.id));
    if (a.questions) {
      box.append(el('h3', { textContent: 'بدي رأيك' }));
      a.questions.forEach((q, i) => { const f = el('fieldset', {}, el('legend', { dir: 'auto', textContent: q.question }));
        for (const o of q.options) f.append(el('label', {}, el('input', { type: q.multiSelect ? 'checkbox' : 'radio', name: a.id + i, value: o.label }), ' ' + o.label), el('small', { textContent: o.description || '' }));
        f.append(el('input', { type: 'text', placeholder: 'أو اكتب جوابك', ariaLabel: 'جواب ثاني' })); box.append(f); });
      box.append(el('div', { className: 'acts' }, el('button', { className: 'yes', textContent: 'ابعت الجواب', onclick: () => {
        const answers = {}; box.querySelectorAll('fieldset').forEach((f, i) => { const v = [...f.querySelectorAll('input:checked')].map(x => x.value), t = f.querySelector('input[type=text]').value.trim(); if (t) v.push(t); if (v.length) answers[a.questions[i].question] = v.join(', '); });
        if (Object.keys(answers).length === a.questions.length) answer({ allow: true, answers }); else fail(new Error('جاوب على كل الأسئلة أول.'));
      } }), el('button', { textContent: 'تجاهل السؤال', onclick: () => answer({ allow: false }) })));
      return box;
    }
    box.append(...[el('h3', { textContent: `موافق على: ${tools[a.tool] || a.tool}؟` }), a.note && el('p', { dir: 'auto', textContent: a.note }), a.fromAgent && el('p', { textContent: 'الطلب من واحد من الفريق.' }), el('pre', { textContent: a.detail })].filter(Boolean));
    box.append(el('div', { className: 'acts' }, el('button', { className: 'yes', textContent: 'موافق', onclick: () => answer({ allow: true }) }),
      a.canAlways && el('button', { textContent: 'موافق، ولا تسأل عن مثله بهالمحادثة', onclick: () => answer({ allow: true, always: true }) }),
      el('button', { className: 'no', textContent: 'مرفوض', onclick: () => answer({ allow: false }) })));
    return box;
  }));
}
const renderChat = () => { renderLog(); renderBar(); renderAsks(); renderSessions(); };
const when = t => { const d = new Date(t), now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString('ar-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-GB'); };
function renderSessions() {
  $('sessions').replaceChildren(...S.sessions.map(s => { const b = el('button', { onclick: () => open(s.id) }, portrait(s.agent || 'assistant', 34), el('div', {}, el('b', { dir: 'auto', textContent: s.title, title: s.title }),
    s.asks ? el('small', { className: 'wait', textContent: 'بستنى موافقتك' }) : el('small', { textContent: s.status === 'busy' ? 'شغال' : `${when(s.at)}${s.agent ? ` · ${nameOf(s.agent)}` : s.own ? '' : ' · VS Code'}` })));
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
  $('teamHint').textContent = n ? `شغالين هلقيت: ${Object.keys(on).map(nameOf).join('، ')}.` : 'الكل فاضي. اختار واحد واحكي معه، أو اسحب المكتب عشان تلفّه.';
  office?.update(ids, on, picked);
  const role = id => id === 'assistant' ? 'بيستلم طلبك، بوزّعه على الفريق، وبيرجعلك بالنتيجة.' : S.team.find(a => a.id === id)?.role || '';
  const talk = id => fresh(id === 'assistant' ? null : id);
  if (!$('tlist').hidden) $('tlist').replaceChildren(...ids.map(id => el('li', {}, portrait(id, 46), el('div', {}, el('b', { textContent: nameOf(id) }), el('br'), role(id)), el('button', { textContent: 'احكي معه', onclick: () => talk(id) }))));
  const card = $('card'); card.hidden = !picked; if (!picked) return;
  const job = on[picked], limited = S.team.find(a => a.id === picked)?.edits === false;
  card.replaceChildren(...[el('div', { className: 'who' }, portrait(picked, 54), el('h3', { textContent: nameOf(picked) })), el('p', { textContent: role(picked) }),
    limited && el('p', { className: 'none', textContent: 'قراءة وتقارير بس، بدون تعديل ملفات.' }), job && el('p', { className: 'job', dir: 'auto', textContent: `${job.wait ? 'بستنى موافقتك' : 'شغال'}: ${job.note}` }),
    el('div', { className: 'acts' }, job ? el('button', { textContent: 'افتح الشغل', onclick: () => open(job.chat) }) : el('button', { textContent: 'ابدأ محادثة', onclick: () => talk(picked) }), el('button', { textContent: 'سكّر', onclick: () => pick(null) }))].filter(Boolean));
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
const CHOICES = [['go', 'نكمّل', 'نكمّل', 'M7 5l12 7-12 7z'], ['hold', 'نأجّل', 'مؤجّل', 'M8 5v14M16 5v14'], ['stop', 'نوقف', 'نوقف', 'M6 6h12v12H6z']];
const LABEL = { go: 'مكمّلين', hold: 'مؤجّل', stop: 'موقّف', none: 'بدون قرار' };
const stateOf = t => !t ? 'none' : /نوقف|ملغ/.test(t) ? 'stop' : /مؤج|متوقف|سنرجع|لاحق/.test(t) ? 'hold' : 'go';
const decisionOf = p => S.decisions.findLast(d => base(d.project) === base(p.name));
const day = d => d.toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long' });
function ago(date) { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date + 'T00:00')) / 864e5); if (Number.isNaN(n)) return date;
  return n <= 0 ? 'اليوم' : n === 1 ? 'مبارح' : n === 2 ? 'قبل يومين' : n < 11 ? `قبل ${n} أيام` : n < 60 ? `قبل ${Math.round(n / 7) === 2 ? 'أسبوعين' : Math.round(n / 7) < 3 ? 'أسبوع ونص' : Math.round(n / 7) + ' أسابيع'}` : `قبل ${Math.round(n / 30) === 2 ? 'شهرين' : Math.round(n / 30) + ' شهور'}`; }
const times = n => n === 1 ? 'تعديل واحد' : n === 2 ? 'تعديلين' : n < 11 ? `${n} تعديلات` : `${n} تعديل`;
const weekRange = (i, n) => { const end = new Date(Date.now() - (n - 1 - i) * 6048e5), start = new Date(end - 6 * 864e5); return `${day(start)} – ${day(end)}`; };

const tip = $('tip');
function showTip(node, title, text) {
  tip.replaceChildren(el('b', { textContent: text }), el('span', { textContent: title })); tip.className = 'on';
  const r = node.getBoundingClientRect(), w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = r.top - tip.offsetHeight - 8 + 'px';
}
const hideTip = () => { tip.className = ''; };

// One bar per week, oldest on the right as Arabic reads. Height = number of saved changes (git commits).
function activity(p) {
  if (!p.weeks) return el('div', { className: 'act quiet' }, el('b', { textContent: p.missing ? 'المجلد مش موجود' : `آخر تعديل ${ago(p.last)}` }), el('span', { textContent: p.missing ? 'انتقل أو انحذف من مكانه.' : 'الرسم الأسبوعي بيظهر للمشاريع المربوطة بـ Git بس.' }));
  const n = p.weeks.length, max = Math.max(...p.weeks), total = p.weeks.reduce((a, b) => a + b, 0), active = p.weeks.filter(Boolean).length;
  const head = total ? `${times(total)} بآخر 4 شهور` : 'ما في شغل بآخر 4 شهور';
  const bars = el('div', { className: 'bars', role: 'img', ariaLabel: `${head}، موزّعة على ${active} من ${n} أسبوع` });
  p.weeks.forEach((v, i) => { const fill = el('i', { className: v ? '' : 'zero' }); fill.style.height = v ? Math.max(10, v / max * 100) + '%' : '3px'; fill.style.setProperty('--i', i);
    const slot = el('span', {}, fill); slot.onmouseenter = () => showTip(slot, weekRange(i, n), v ? times(v) : 'بدون شغل'); slot.onmouseleave = hideTip; bars.append(slot); });
  return el('div', { className: 'act' }, el('b', { textContent: head }), bars, el('div', { className: 'axis' }, el('span', { textContent: 'قبل 4 شهور' }), el('span', { textContent: 'هالأسبوع' })));
}

function identity(p) {
  const c = S.names.find(n => n.name === base(p.name)); if (!c?.card) return null;
  const sw = el('span', { className: 'sw' }); for (const x of c.colors) { const i = el('i'); i.style.background = x; sw.append(i); }
  return el('p', { className: 'ident' }, sw, el('a', { href: encodeURI('vscode://file/' + c.file.replaceAll('\\', '/')), textContent: 'ملف الهوية البصرية' }), c.old && el('span', { className: 'old', textContent: 'الشكل تغيّر بعده' }));
}

function card(p) {
  const d = decisionOf(p), st = stateOf(d?.decision), about = p.name.match(/\((.*)\)/)?.[1];
  const box = el('article', { className: `proj ${st}` }); box.dataset.name = p.name;
  const info = el('div', { className: 'info' }, el('div', { className: 'name' }, el('h4', { textContent: base(p.name) }), el('span', { className: `pill ${st}`, textContent: /أولوية/.test(d?.decision || '') ? 'الأولوية هلقيت' : LABEL[st] })),
    about && el('p', { className: 'about', textContent: about }),
    el('p', { className: 'facts' }, `آخر شغل ${ago(p.last)}`, p.dirty ? el('span', { className: 'warn', textContent: `${times(p.dirty)} لسا ما انحفظت بـ Git` }) : null));
  const choose = el('div', { className: 'choose', role: 'group', ariaLabel: `قرارك على ${base(p.name)}` }, ...CHOICES.map(([k, text, value, path]) => { const b = el('button', { type: 'button', className: k, onclick: () => decide(p, k, value, text) }, icon(path), text); b.setAttribute('aria-pressed', k === st); return b; }));
  const more = el('details', { className: 'more' }, el('summary', { textContent: 'التفاصيل' }), el('div', {}, el('p', { dir: 'auto', textContent: p.note }), d && el('p', { textContent: `قرارك (${d.date}): ${d.decision}. ${d.why}` }), identity(p), p.dir && el('p', { className: 'path', dir: 'ltr', textContent: p.dir + (p.branch ? `  (${p.branch})` : '') }),
    p.weeks?.some(Boolean) && el('table', {}, el('caption', { textContent: 'التعديلات كل أسبوع' }), ...p.weeks.map((v, i) => v && el('tr', {}, el('td', { textContent: weekRange(i, p.weeks.length) }), el('td', { textContent: times(v) }))).reverse())));
  const links = el('div', { className: 'links' }, el('button', { type: 'button', textContent: 'اسأل المساعد عنه', onclick: () => { fresh(); $('text').value = `شو وضع مشروع ${base(p.name)}، وشو الخطوة الجاية فيه؟`; grow(); } }),
    !p.missing && p.dir && el('a', { href: encodeURI('vscode://file/' + p.dir.replaceAll('\\', '/')), textContent: 'افتحه بـ VS Code' }));
  box.append(info, activity(p), el('div', { className: 'side' }, choose, links), more); return box;
}

let filter = 'all', toastTimer;
function toast(text, undo) { const t = $('toast'); t.replaceChildren(el('span', { textContent: text }), ...(undo ? [el('button', { type: 'button', textContent: 'تراجع', onclick: () => { t.className = ''; undo(); } })] : [])); t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 7000); }
function refreshCard(p) { const old = [...document.querySelectorAll('.proj')].find(x => x.dataset.name === p.name), open = old?.querySelector('details').open; if (!old) return; const c = card(p); c.querySelector('details').open = open; old.replaceWith(c); renderFilters(); renderDecisions(); }
async function decide(p, key, value, text) {
  if (stateOf(decisionOf(p)?.decision) === key) return toast(`${base(p.name)}: القرار الحالي أصلاً "${text}".`);
  try { S.decisions = (await api('/api/decision', { project: p.name, decision: value })).decisions; refreshCard(p); [...document.querySelectorAll('.proj')].find(x => x.dataset.name === p.name)?.querySelector(`.choose .${key}`)?.focus({ preventScroll: true });
    toast(`انحفظ قرارك: ${base(p.name)}، ${text}.`, async () => { try { S.decisions = (await api('/api/decision/undo', { project: p.name, decision: value })).decisions; refreshCard(p); toast('رجع القرار السابق.'); } catch (e) { toast(`ما قدرت أتراجع: ${e.message}`); } }); }
  catch (e) { toast(`ما انحفظ القرار: ${e.message}`); }
}
function renderFilters() {
  const count = { all: S.projects.length, go: 0, hold: 0, stop: 0, none: 0 }; for (const p of S.projects) count[stateOf(decisionOf(p)?.decision)]++;
  $('filters').replaceChildren(...[['all', 'الكل'], ...Object.entries(LABEL)].map(([k, t]) => { const b = el('button', { type: 'button', onclick: () => { filter = k; renderProjects(); } }, t, el('span', { textContent: count[k] })); b.setAttribute('aria-pressed', k === filter); return b; }));
  const late = S.projects.filter(p => p.dirty).length;
  $('psum').textContent = `${S.projects.length} مشروع${late ? `، منهم ${late} فيهم شغل لسا ما انحفظ بـ Git` : ''}. العمود الأطول يعني أسبوع فيه شغل أكثر.`;
}
const VERDICT = { approve: ['go', 'وافق'], deny: ['stop', 'رفض'], wait: ['hold', 'تركها إلك'] };
const renderManager = () => { const l = S.manager || []; $('managerBox').hidden = !l.length; $('manager').replaceChildren(...l.toReversed().map(d => el('div', { className: 'dec' }, el('span', { textContent: when(Date.parse(d.at)) }), el('b', { dir: 'auto', textContent: d.what }),
  el('span', {}, el('span', { className: `pill ${VERDICT[d.verdict][0]}`, textContent: VERDICT[d.verdict][1] }), ` ${d.why}${d.undo ? ` للتراجع: ${d.undo}` : ''}`)))); };
const renderDecisions = () => $('decisions').replaceChildren(...S.decisions.toReversed().slice(0, 12).map(d => el('div', { className: 'dec' }, el('span', { textContent: d.date }), el('b', { textContent: base(d.project) }), el('span', {}, el('span', { className: `pill ${stateOf(d.decision)}`, textContent: LABEL[stateOf(d.decision)] }), ` ${d.decision}`))));
const seen = new IntersectionObserver(list => { let k = 0; for (const x of list) if (x.isIntersecting) { x.target.style.setProperty('--d', Math.min(k++, 4) * 70 + 'ms'); x.target.classList.replace('wait', 'in'); seen.unobserve(x.target); } }, { rootMargin: '0px 0px -6% 0px' });
function renderProjects(animate) {
  const out = []; let group; seen.disconnect(); renderFilters();
  for (const p of S.projects) {
    if (filter !== 'all' && stateOf(decisionOf(p)?.decision) !== filter) continue;
    if (p.group !== group) out.push(el('h3', { textContent: group = p.group }));
    const c = card(p); if (animate) { c.classList.add('wait'); seen.observe(c); } out.push(c);
  }
  $('plist').replaceChildren(...(out.length ? out : [el('p', { className: 'nothing', textContent: 'ما في مشاريع بهالحالة.' })])); renderDecisions();
}
async function loadProjects(force) {
  const first = !S.projects.length; $('refresh').disabled = true; $('refresh').classList.add('spin');
  if (first) $('plist').replaceChildren(...[1, 2, 3].map(() => el('div', { className: 'ghost' })));
  try { S.projects = (await api('/api/projects' + (force ? '?fresh' : ''))).projects; renderProjects(first); if (force) toast('تحدّثت الأرقام.'); }
  catch (e) { first ? $('plist').replaceChildren(el('p', { className: 'nothing', textContent: `ما قدرت أفحص المشاريع: ${e.message}. جرّب "حدّث الأرقام".` })) : toast(`ما قدرت أحدّث: ${e.message}`); }
  $('refresh').disabled = false; $('refresh').classList.remove('spin');
}
$('projects').addEventListener('scroll', () => { hideTip(); $('projects').classList.toggle('down', $('projects').scrollTop > 70); }, { passive: true });
$('helpBtn').onclick = () => $('help').showModal(); $('helpClose').onclick = () => $('help').close(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };

const fail = e => { $('error').hidden = !e; $('error').textContent = e ? e.message : ''; };
async function state() { Object.assign(S, await api('/api/state')); if ($('who').options.length < 2) $('who').replaceChildren(new Option('المساعد', ''), ...S.team.map(a => new Option(nameOf(a.id), a.id))); renderSessions(); renderManager(); renderTeam(); renderBar(); if (!S.chat.msgs.length && S.chat.status === 'idle') renderLog(); }
function tab(t) { for (const s of ['chat', 'projects', 'team']) $(s).hidden = s !== t; document.querySelectorAll('nav button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); if (t === 'projects') state().then(() => loadProjects()); t === 'team' ? showOffice() : office?.stop(); }
let opening = 0;
async function open(id) { const n = ++opening; tab('chat'); fail(); try { const c = await api('/api/chat?id=' + id); if (n !== opening) return; S.chat = c; history.replaceState(null, '', '#' + id); renderChat(); } catch (e) { fail(new Error(`ما قدرت أفتح المحادثة: ${e.message}`)); } }
function fresh(agent = null) { opening++; S.chat = empty(agent); history.replaceState(null, '', '/'); tab('chat'); fail(); renderChat(); $('text').focus(); }
let sending = false;
async function say(text) {
  text = text.trim(); if (!text || sending) return; sending = true; fail();
  try { const { id } = await api('/api/say', { chat: S.chat.id, text, agent: S.chat.agent || undefined, refs: refs(text, mentionable()), video: video.value(), review: $('revWrap').hidden ? undefined : $('rev').value }); $('text').value = ''; grow(); await open(id); await state(); }
  catch (e) { fail(new Error(`ما انبعثت الرسالة: ${e.message}`)); } finally { sending = false; }
}
const marks = kind => refs($('text').value, mentionable()).filter(r => r.kind === kind).map(r => r.id);
const video = videoBar($('vbar'), $('vmenu'), { projects: () => S.names, text: () => marks('#') });
const videoTools = () => video.show(S.chat, S.chat.agent === 'social-video' || marks('@').includes('social-video'));
// The look may change while this page stays open: read the projects again on return, and when one is called.
let readAt = 0, called = '';
async function again() { if (Date.now() - readAt < 3000) return; readAt = Date.now(); try { S.names = (await api('/api/names')).names; video.refresh(); } catch {} }
addEventListener('focus', again); $('vbar').addEventListener('pointerdown', again);
$('text').addEventListener('input', () => { const now = marks('#').join(); if (now && now !== called) { readAt = 0; again(); } called = now; });
const grow = () => { $('text').style.height = 'auto'; $('text').style.height = $('text').scrollHeight + 2 + 'px'; };

let es, lost = false;
function listen() {
  es = new EventSource('/api/events');
  es.onopen = () => { $('link').textContent = ''; if (lost) { lost = false; state(); if (S.chat.id) open(S.chat.id); } };
  es.onerror = () => { lost = true; $('link').textContent = 'انقطع الاتصال بالبرنامج، بحاول أرجع…'; };
  es.onmessage = ev => {
    const e = JSON.parse(ev.data), c = S.chat, mine = e.chat === c.id;
    if (e.type === 'agents') { e.agents.length ? S.running.set(e.chat, e.agents) : S.running.delete(e.chat); renderTeam(); if (mine) { c.agents = e.agents; renderBar(); } return; }
    if (['status', 'ask', 'answered'].includes(e.type)) state();
    if (e.type === 'ask' && document.hidden) document.title = 'بستنى موافقتك';
    if (e.type === 'manager') return void state();
    if (!mine) return;
    if (e.type === 'route') { c.route = e.steps; return renderRoute(); }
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'إيد اليمين'; });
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
state().then(() => { const id = location.hash.slice(1); if (/^[0-9a-f-]{36}$/.test(id)) open(id); }).catch(fail);
