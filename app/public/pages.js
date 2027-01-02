// Three pages: today, finished work, usage. And the settings window (language, phone).
import { T, EN, LOCALE, count, setLanguage } from '/i18n.js';

export function createPages({ $, el, api, portrait, nameOf, toast, when, base, open, fresh, tab, S }) {
  const iso = (d = new Date()) => d.toLocaleDateString('sv'), nice = d => new Date(d + 'T00:00').toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
  const place = s => s?.replaceAll('_', ' ') || '', btn = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });
  const nothing = text => el('p', { className: 'nothing', textContent: text });
  const inDays = n => n === 0 ? T('اليوم') : n === 1 ? T('بكرا') : n < 0 ? (EN ? `${count(-n, [], 'day')} late` : `متأخر ${count(-n, ['يوم', 'يومين', 'أيام', 'يوم'])}`) : EN ? `in ${n} days` : `بعد ${n === 2 ? 'يومين' : count(n, ['', '', 'أيام', 'يوم'])}`;
  const daysTo = d => Math.round((Date.parse(d) - Date.parse(iso())) / 864e5);
  let shown = '';

  // ---------- today ----------
  let day = null, editing = null, allDone = false;
  const named = d => d.project && !d.task.includes(d.project) ? `${d.task} · ${d.project}` : d.task;
  const TOP = {
    ask: d => [T('في إشي واقف وبستنى موافقتك'), d.title, [T('افتحه'), () => open(d.chat)]],
    late: d => [EN ? `${count(d.days, [], 'day')} late` : `متأخر ${count(d.days, ['يوم', 'يومين', 'أيام', 'يوم'])}`, named(d), [T('اشتغل عليها مع المختار'), () => work(d)]],
    due: d => [EN ? `Due ${inDays(d.days)}` : `موعدها ${inDays(d.days)}`, named(d), [T('اشتغل عليها مع المختار'), () => work(d)]],
    priority: d => [T('أولويتك حسب قرارك'), d.project, [T('كمّل مع المختار'), () => work({ task: '', project: d.project })]],
    review: d => [T('شغل جاهز بستنى رأيك'), count(d.n, ['ملف واحد', 'ملفين', 'ملفات', 'ملف'], 'file'), [T('شوف الشغل'), () => tab('works')]],
    free: () => [T('ما في إشي مستعجل'), T('اختار شو بدك تنجز اليوم'), [T('اسأل المختار'), () => draft(T('شو أحسن إشي أشتغل عليه اليوم؟'))]],
  };
  const draft = text => { fresh(); $('text').value = text; $('text').dispatchEvent(new Event('input')); };
  const work = d => draft(d.task ? (d.project ? T`بدي أشتغل على: ${d.task} (${d.project}). شو أول خطوة؟` : T`بدي أشتغل على: ${d.task}. شو أول خطوة؟`) : T`وين واصلين في ${d.project}، وشو أول خطوة اليوم؟`);
  const block = (title, ...kids) => el('section', { className: 'box' }, el('h3', { textContent: title }), ...kids);
  async function loadToday() {
    const first = !day; if (first) $('todayBody').replaceChildren(el('div', { className: 'ghost' }), el('div', { className: 'ghost' }));
    try { day = await api('/api/today'); drawToday(); badge(); } catch (e) { if (first) $('todayBody').replaceChildren(nothing(T`ما قدرت أجهّز الملخص: ${e.message}`)); }
  }
  // A redraw replaces the buttons: put the keyboard back on the same one, or the nearest that is left.
  const keep = (box, draw) => { const SEL = 'button,input,select,summary,a[href]', l = () => [...box.querySelectorAll(SEL)], i = l().indexOf(document.activeElement); draw(); if (i >= 0) { const n = l(); (n[i] || n.at(-1))?.focus({ preventScroll: true }); } };
  const drawToday = () => keep($('todayBody'), paintToday);
  function paintToday() {
    const d = day; $('todayDate').textContent = nice(iso());
    const [label, what, [go, run]] = TOP[d.top.kind](d.top);
    const top = el('div', { className: 'top' }, el('div', {}, el('p', { textContent: label }), el('h3', { dir: 'auto', textContent: what })), btn(go, run));
    const waiting = [...d.asks.map(a => el('li', {}, portrait(a.agent || 'assistant', 34), el('div', {}, el('b', { dir: 'auto', textContent: a.title }), el('small', { textContent: T('بستنى موافقتك') })), btn(T('جاوب'), () => open(a.id)))),
      ...(d.review ? [el('li', {}, el('div', {}, el('b', { textContent: count(d.review, ['ملف جديد', 'ملفين جداد', 'ملفات جديدة', 'ملف جديد'], 'new file') }), el('small', { textContent: T('شوفهم وقول معتمد أو عدّل') })), btn(T('شوف الشغل'), () => tab('works')))] : []),
      ...d.left.map(m => el('li', {}, portrait('assistant', 34), el('div', {}, el('b', { dir: 'auto', textContent: m.what }), el('small', { dir: 'auto', textContent: m.why })), m.chat && btn(T('افتح'), () => open(m.chat))))];
    const did = [...d.commits.map(c => el('li', {}, el('div', {}, el('b', { textContent: c.project }), el('small', { textContent: count(c.count, ['تعديل واحد', 'تعديلين', 'تعديلات', 'تعديل'], 'change') }), el('p', { dir: 'auto', textContent: c.items[0] })))),
      ...d.works.map(w => el('li', {}, w.role && portrait(w.role, 34), el('div', {}, el('b', { dir: 'auto', textContent: w.name }), el('small', { textContent: [place(w.project), w.role && nameOf(w.role)].filter(Boolean).join(' · ') })), btn(T('شوفه'), () => { tab('works'); view(w); }))),
      ...d.chats.map(c => el('li', {}, portrait(c.agent || 'assistant', 34), el('div', {}, el('b', { dir: 'auto', textContent: c.title }), el('small', { textContent: c.status === 'busy' ? T('شغال') : when(c.at) })), btn(T('افتح'), () => open(c.id))))];
    $('todayBody').replaceChildren(top, el('div', { className: 'cols' },
      el('div', {}, block(T('المواعيد والمهام'), taskForm(), taskList())),
      el('div', {}, block(T('بستنى ردك'), waiting.length ? el('ul', { className: 'rows' }, ...waiting) : el('p', { className: 'hint', textContent: T('ولا إشي. كله ماشي.') })),
        block(T('شو انعمل من مبارح'), did.length ? el('ul', { className: 'rows' }, ...did) : el('p', { className: 'hint', textContent: T('ما في شغل محفوظ من مبارح.') })))));
  }
  const send = async (body, done) => { try { day.tasks = (await api('/api/task', body)).tasks; editing = null; drawToday(); badge(); if (done) toast(...done); loadToday(); return true; } catch (e) { toast(e.message); return false; } };
  const pure = t => ({ date: t.date, project: t.project, task: t.task });
  function taskForm(t) {
    const names = [...new Set([...S.names.map(n => n.name), ...(t?.project ? [t.project] : [])])];
    const what = el('input', { type: 'text', value: t?.task || '', placeholder: T('مهمة جديدة'), ariaLabel: T('المهمة'), maxLength: 300, required: true, dir: 'auto' }), date = el('input', { type: 'date', value: t?.date || '', ariaLabel: T('الموعد') });
    const proj = el('select', { ariaLabel: T('المشروع') }, new Option(T('بدون مشروع'), ''), ...names.map(n => new Option(n, n))); proj.value = t?.project || '';
    const f = el('form', { className: 'taskForm' }, what, date, proj, el('button', { textContent: t ? T('احفظ') : T('أضف') }), t && btn(T('إلغاء'), () => { editing = null; drawToday(); }));
    f.onsubmit = e => { e.preventDefault(); send({ op: t ? 'edit' : 'add', task: what.value, date: date.value, project: proj.value, was: t && pure(t) }); }; return f;
  }
  function taskList() {
    const l = day.tasks.filter(t => !t.done).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1), done = day.tasks.filter(t => t.done);
    if (!day.tasks.length) return el('p', { className: 'hint', textContent: T('ما في مهام. أضف وحدة، أو قول للمختار: ذكّرني بكذا يوم كذا.') });
    const row = t => { if (editing === t) return el('li', {}, taskForm(t));
      const n = t.date && !t.done ? daysTo(t.date) : null, box = el('input', { type: 'checkbox', checked: t.done, ariaLabel: T`خلصت: ${t.task}` });
      box.onchange = () => send({ op: t.done ? 'open' : 'done', ...pure(t) }, t.done ? null : [T`خلصت: ${t.task}`, () => send({ op: 'open', ...pure(t) })]);
      return el('li', { className: t.done ? 'done' : '' }, box, el('div', {}, el('b', { dir: 'auto', textContent: t.task }), el('small', {}, t.project && `${t.project} `, n != null && el('span', { className: `pill ${n < 0 ? 'stop' : n <= 3 ? 'hold' : ''}`, textContent: inDays(n), title: nice(t.date) }))),
        el('span', { className: 'mini' }, !t.done && btn(T('عدّل'), () => { editing = t; drawToday(); }), btn(T('احذف'), () => send({ op: 'remove', ...pure(t) }, [T('انحذفت المهمة.'), () => send({ op: 'add', ...pure(t), state: t.state })])))); };
    return el('div', {}, el('ul', { className: 'rows' }, ...l.map(row)), done.length && el('details', { className: 'more', open: allDone, ontoggle: e => { allDone = e.target.open; } }, el('summary', { textContent: T`خلصوا (${done.length})` }), el('ul', { className: 'rows' }, ...done.slice(-20).reverse().map(row))));
  }
  function badge() { const n = day ? day.asks.length + day.tasks.filter(t => !t.done && t.date && daysTo(t.date) <= 0).length : 0; $('dueN').hidden = !n; $('dueN').textContent = n; }

  // ---------- finished work ----------
  const STATES = { new: [T('بستنى رأيك'), ''], ok: [T('معتمد'), 'go'], fix: [T('بدو تعديل'), 'hold'] }, KINDS = { video: T('فيديو'), image: T('صورة'), audio: T('صوت'), text: T('نص'), page: T('صفحة'), doc: T('ملف') };
  const url = w => '/file?p=' + encodeURIComponent(w.file) + '&v=' + w.at;
  let works = null, pick = { state: 'all', project: '', kind: '' }, limit = 24, viewed = null;
  try { const p = JSON.parse(sessionStorage.getItem('works-pick')); if (p) { limit = Number(p.limit) || 24; for (const k of Object.keys(pick)) if (typeof p[k] === 'string') pick[k] = p[k]; } } catch {}
  async function loadWorks() {
    if (!works) $('wgrid').replaceChildren(...[1, 2, 3].map(() => el('div', { className: 'ghost' })));
    try { works = (await api('/api/works')).works; drawWorks(); } catch (e) { $('wgrid').replaceChildren(nothing(T`ما قدرت أقرأ الشغل: ${e.message}`)); }
  }
  function thumb(w) {
    const u = url(w);
    if (w.kind === 'image') return el('img', { src: u, alt: '', loading: 'lazy' });
    if (w.kind === 'video') return el('video', { src: u + '#t=1', preload: 'metadata', muted: true, tabIndex: -1 });
    return el('span', { className: 'ext', textContent: w.name.split('.').pop().toUpperCase() });
  }
  const drawWorks = () => keep($('wgrid').parentElement, paintWorks);
  function paintWorks() {
    if (pick.project && pick.project !== '*' && !works.some(w => w.project === pick.project)) pick.project = '';
    try { sessionStorage.setItem('works-pick', JSON.stringify({ ...pick, limit })); } catch {}
    const own = works.filter(w => pick.project === '*' ? w.sample : !w.sample && (!pick.project || w.project === pick.project)).filter(w => !pick.kind || w.kind === pick.kind), n = { all: own.length, new: 0, ok: 0, fix: 0 }; for (const w of own) n[w.state]++;
    $('wfilters').replaceChildren(...[['all', T('الكل')], ...Object.entries(STATES).map(([k, s]) => [k, s[0]])].map(([k, t]) => { const b = el('button', { type: 'button', onclick: () => { pick.state = k; limit = 24; drawWorks(); } }, t, el('span', { textContent: n[k] })); b.setAttribute('aria-pressed', k === pick.state); return b; }));
    const projects = [...new Set(works.filter(w => !w.sample).map(w => w.project))], sel = (label, key, opts) => { const s = el('select', { ariaLabel: label, onchange: e => { pick[key] = e.target.value; limit = 24; drawWorks(); } }, ...opts.map(([v, t]) => new Option(t, v))); s.value = pick[key]; return s; };
    $('wpick').replaceChildren(sel(T('المشروع'), 'project', [['', T('كل المشاريع')], ...projects.map(p => [p, place(p)]), ...(works.some(w => w.sample) ? [['*', T('عيّنات')]] : [])]), sel(T('النوع'), 'kind', [['', T('كل الأنواع')], ...Object.entries(KINDS)]));
    const l = own.filter(w => pick.state === 'all' || w.state === pick.state);
    $('wgrid').replaceChildren(...(l.length ? l.slice(0, limit).map(w => { const [t, c] = STATES[w.state];
      return el('button', { type: 'button', className: 'work', onclick: () => view(w) }, el('span', { className: `thumb ${w.kind}` }, thumb(w)), el('b', { dir: 'auto', textContent: w.name }), el('small', { textContent: [KINDS[w.kind], place(w.project), w.role && nameOf(w.role), when(w.at)].filter(Boolean).join(' · ') }), el('span', { className: `pill ${c}`, textContent: w.again ? T('نسخة جديدة') : t })); })
      : [nothing(works.length ? T('ما في شغل بهالاختيار.') : T('لسا ما في شغل. أي فيديو أو صورة أو نص يعملها الفريق بتطلع هون.'))]), ...(l.length > limit ? [btn(T('اعرض أكثر'), () => { limit += 24; drawWorks(); }, 'moreBtn')] : []));
  }
  async function view(w) {
    viewed = w; const box = $('viewer'), u = url(w), stage = el('div', { className: 'stage' });
    if (w.kind === 'image') stage.append(el('img', { src: u, alt: w.name }));
    else if (w.kind === 'video') stage.append(el('video', { src: u, controls: true, autoplay: true }));
    else if (w.kind === 'audio') stage.append(el('audio', { src: u, controls: true }));
    else if (w.kind === 'page') { const f = el('iframe', { title: w.name }); f.setAttribute('sandbox', ''); f.src = u; stage.append(f); }
    else if (w.kind === 'text') { const p = el('pre', { dir: 'auto', textContent: '…' }); stage.append(p); fetch(u).then(r => r.text()).then(t => { p.textContent = t.slice(0, 200000); }, () => { p.textContent = T('ما قدرت أفتح الملف.'); }); }
    else stage.append(el('a', { href: u, target: '_blank', rel: 'noopener', textContent: T('افتح الملف') }));
    const note = el('textarea', { rows: 2, dir: 'auto', placeholder: T('شو بدك يتعدّل؟'), ariaLabel: T('شو بدك يتعدّل؟'), value: w.state === 'fix' ? w.note : '' });
    const judge = async v => { try { await api('/api/work', { file: w.file, verdict: v }); box.close(); await loadWorks(); toast(v === 'ok' ? T`معتمد: ${w.name}` : T('رجع بدون قرار.'), v === 'ok' ? async () => { await api('/api/work', { file: w.file, verdict: 'new' }); loadWorks(); } : null); } catch (e) { toast(e.message); } };
    const fix = btn(T('ابعت التعديل'), async () => { if (!note.value.trim()) return note.focus(); fix.disabled = true; try { const r = await api('/api/work/fix', { file: w.file, note: note.value, ui: EN ? 'en' : 'ar' }); box.close(); works = null; open(r.id); } catch (e) { toast(e.message); fix.disabled = false; } });
    box.replaceChildren(el('div', { className: 'vhead' }, w.role && portrait(w.role, 38), el('div', {}, el('h2', { id: 'viewT', dir: 'auto', textContent: w.name }), el('small', { textContent: [place(w.project), w.role && nameOf(w.role), when(w.at)].filter(Boolean).join(' · ') })), btn(T('سكّر'), () => box.close())), stage,
      el('div', { className: 'verdict' }, w.state === 'ok' ? btn(T('ألغِ الاعتماد'), () => judge('new')) : btn(T('اعتمده'), () => judge('ok'), 'yes'), note, fix),
      el('p', { className: 'hint' }, T('التعديل بيرجع لنفس الموظف اللي عمله.'), ' ', w.chat && btn(T('افتح محادثته'), () => { box.close(); open(w.chat); }, 'plain')));
    if (!box.open) box.showModal();
  }
  $('viewer').addEventListener('close', () => { $('viewer').replaceChildren(); viewed = null; }); $('viewer').onclick = e => { if (e.target === $('viewer')) $('viewer').close(); };

  // ---------- usage ----------
  let used = null, plan, span = 7;
  const AGENT = { '*direct': T('إنت مباشرة (VS Code)'), 'general-purpose': T('مساعدين عامّين'), agent: T('مساعدين عامّين') }, PROJECT = { '*desk': T('المكتب نفسه'), '*home': T('مجلدك الرئيسي') };
  async function loadUsage() {
    if (!used) $('usageBody').replaceChildren(el('div', { className: 'ghost' }), el('p', { className: 'hint', textContent: T('بقرأ السجلات. أول مرة بتاخذ شوي.') }));
    api('/api/limits').then(r => { plan = r.limits; if (used) drawUsage(); }, () => { plan = null; if (used) drawUsage(); });
    try { used = await api('/api/usage'); drawUsage(); } catch (e) { $('usageBody').replaceChildren(nothing(T`ما قدرت أحسب الاستهلاك: ${e.message}`)); }
  }
  const pct = (a, b) => { const p = b ? a / b * 100 : 0; return p > 0 && p < 1 ? '<1%' : Math.round(p) + '%'; };
  function bars(title, rows, label, face) {
    const m = new Map(); for (const r of rows) { const k = label(r); m.set(k, (m.get(k) || 0) + r.w); } const l = [...m].sort((a, b) => b[1] - a[1]), sum = l.reduce((a, x) => a + x[1], 0), rest = l.slice(9);
    const list = rest.length > 1 ? [...l.slice(0, 9), [T`غيرهم (${rest.length})`, rest.reduce((a, x) => a + x[1], 0)]] : l;
    return el('section', { className: 'box' }, el('h3', { textContent: title }), el('table', { className: 'share' }, ...list.map(([k, v]) => { const i = el('i'); i.style.width = Math.max(.6, v / list[0][1] * 100) + '%'; return el('tr', {}, el('th', { scope: 'row', dir: 'auto', textContent: face ? face(k) : k }), el('td', { className: 'bar' }, i), el('td', { dir: 'ltr', textContent: pct(v, sum) })); })));
  }
  function meter(name, x) {
    const i = el('i'); i.style.width = Math.min(100, x.used) + '%'; const m = el('div', { className: `meter ${x.used >= 90 ? 'full' : x.used >= 70 ? 'high' : ''}`, role: 'meter', ariaLabel: name, ariaValueNow: x.used, ariaValueMin: 0, ariaValueMax: 100 }, i);
    const r = x.resets ? new Date(x.resets) : null; return el('div', { className: 'limit' }, el('p', {}, el('span', { textContent: name }), el('b', { textContent: x.used + '%' })), m, el('small', { textContent: r ? T`بتجدد ${r.toLocaleString(LOCALE, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}` : '' }));
  }
  function drawUsage() {
    const from = iso(new Date(Date.now() - (span - 1) * 864e5)), rows = used.rows.filter(r => r.day >= from), total = rows.reduce((a, r) => a + r.w, 0);
    const days = Array.from({ length: span }, (_, i) => iso(new Date(Date.now() - (span - 1 - i) * 864e5))), per = days.map(d => rows.filter(r => r.day === d).reduce((a, r) => a + r.w, 0)), max = Math.max(...per, 1e-9);
    const choose = el('div', { className: 'chips', role: 'group', ariaLabel: T('الفترة') }, ...[[7, T('آخر 7 أيام')], [30, T('آخر 30 يوم')]].map(([n, t]) => { const b = btn(t, () => { span = n; drawUsage(); }); b.setAttribute('aria-pressed', n === span); return b; }));
    const short = d => new Date(d + 'T00:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
    const chart = el('div', { className: 'bars tall', role: 'img', ariaLabel: T('الاستهلاك كل يوم') }, ...per.map((v, i) => { const f = el('i', { className: v ? '' : 'zero' }); f.style.height = v ? Math.max(2, v / max * 100) + '%' : '3px'; return el('span', { title: `${short(days[i])}: ${pct(v, total)}` }, f); }));
    const table = el('details', { className: 'more' }, el('summary', { textContent: T('الأرقام بجدول') }), el('table', {}, ...days.map((d, i) => per[i] && el('tr', {}, el('td', { textContent: short(d) }), el('td', { textContent: pct(per[i], total) }))).reverse()));
    $('usageBody').replaceChildren(...[
      plan && (plan.five || plan.week) && el('section', { className: 'box limits' }, el('h3', { textContent: T`خطتك${plan.plan ? ` (${plan.plan})` : ''}` }), plan.five && meter(T('آخر 5 ساعات'), plan.five), plan.week && meter(T('هالأسبوع'), plan.week)),
      plan === undefined && el('p', { className: 'hint', textContent: T('بسأل Claude عن حدود خطتك…') }), plan === null && el('p', { className: 'hint', textContent: T('Claude ما رجّع حدود الخطة هالمرة. التوزيع تحت شغال عادي.') }),
      choose, ...(total ? [el('div', { className: 'cols' }, bars(T('حسب المشروع'), rows, r => PROJECT[r.project] || r.project), bars(T('حسب الموظف'), rows, r => AGENT[r.agent] || nameOf(r.agent))),
        el('section', { className: 'box' }, el('h3', { textContent: T('كل يوم') }), chart, el('div', { className: 'axis' }, el('span', { textContent: short(days[0]) }), el('span', { textContent: T('اليوم') })), table)] : [nothing(T('ما في استهلاك بهالفترة.'))]),
      el('p', { className: 'hint', textContent: T('النسب تقدير: محسوبة من سجلات Claude Code على هالجهاز، والموديل الأقوى بينحسب أثقل. الأرقام ما بتطلع من الجهاز.') })].filter(Boolean));
  }

  // ---------- settings ----------
  let timer = 0;
  const box = $('settings'), step = (...k) => el('li', {}, ...k);
  async function phone(body) { try { drawPhone(await api('/api/phone', body)); return true; } catch (e) { const p = $('phoneErr'); if (p) p.textContent = e.message; else toast(e.message); return false; } }
  const NET = { net: T('ما في اتصال بتيليجرام هلقيت، بحاول مرة ثانية.'), token: T('تيليجرام رفض الرمز. افصل الجوال واربطه برمز جديد.'), busy: T('في برنامج ثاني بيستعمل نفس البوت.') };
  function drawPhone(p) {
    clearTimeout(timer); const out = [], err = el('p', { id: 'phoneErr', className: 'bad', role: 'alert', textContent: NET[p.error] || '' });
    if (!p.set) {
      const key = el('input', { type: 'password', autocomplete: 'off', ariaLabel: T('رمز البوت'), placeholder: T('رمز البوت'), dir: 'ltr' }), go = el('button', { className: 'yes', textContent: T('اربط') });
      const f = el('form', { className: 'taskForm' }, key, go); f.onsubmit = async e => { e.preventDefault(); err.textContent = ''; go.disabled = true; if (!await phone({ op: 'setup', token: key.value })) go.disabled = false; };
      out.push(el('p', { textContent: T('الطلبات المهمة بتوصلك على تيليجرام، وبتوافق أو بترفض من جوالك وإنت برا.') }), el('ol', {}, step(T('افتح تيليجرام وابحث عن '), el('b', { dir: 'ltr', textContent: '@BotFather' }), T(' (اللي عليه علامة زرقا).')), step(T('ابعتله '), el('b', { dir: 'ltr', textContent: '/newbot' }), T(' واختار أي اسم.')), step(T('انسخ الرمز الطويل اللي بيعطيك ياه وحطه هون:'))), f,
        el('p', { className: 'hint', textContent: T('نص الطلب بيمر عن طريق تيليجرام. كلمات السر وإعدادات الموقع ما بتنبعت، وموافقتها من الجهاز بس. والجهاز لازم يكون شغال.') }));
    } else if (!p.paired) {
      out.push(el('p', {}, T('ضايل خطوة. افتح البوت '), el('b', { dir: 'ltr', textContent: '@' + p.bot }), T(' على جوالك وابعتله هالرقم:')), p.code ? el('p', { className: 'code', dir: 'ltr', textContent: p.code }) : btn(T('اعطيني رقم جديد'), () => phone({ op: 'code' }), 'yes'), el('p', { className: 'hint', textContent: T('الرقم صالح 10 دقايق.') }), btn(T('إلغاء الربط'), () => phone({ op: 'off' })));
      timer = setTimeout(async () => { if (box.open) try { drawPhone(await api('/api/phone')); } catch {} }, 2500);
    } else {
      const opt = (k, text) => { const i = el('input', { type: 'checkbox', checked: p[k] }); i.onchange = () => phone({ op: 'prefs', [k]: i.checked }); return el('label', {}, i, text); };
      out.push(el('p', { className: 'good' }, T`الجوال مربوط${p.name ? `: ${p.name}` : ''}`), opt('done', T('خبرني لما يخلص شغل طويل')), opt('daily', T('ابعتلي ملخص كل يوم الساعة 9 الصبح')), el('div', { className: 'acts' }, btn(T('ابعت رسالة تجربة'), async () => { if (await phone({ op: 'test' })) toast(T('انبعتت. شوف جوالك.')); }), btn(T('افصل الجوال'), () => phone({ op: 'off' }), 'no')));
    }
    $('phoneBox').replaceChildren(...out, err);
  }
  $('setBtn').onclick = async () => { box.showModal(); await phone(); };
  $('setClose').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.addEventListener('close', () => clearTimeout(timer));
  for (const b of document.querySelectorAll('#langs button')) { b.setAttribute('aria-pressed', b.lang === (EN ? 'en' : 'ar')); b.onclick = () => setLanguage(b.lang); }

  return {
    show(t) { shown = t; if (t === 'today') loadToday(); if (t === 'works') loadWorks(); if (t === 'usage') loadUsage(); },
    /** Something started, ended or asks: keep the open page right. */
    changed() { if (editing || document.activeElement?.closest?.('.taskForm')) return; clearTimeout(this.t); this.t = setTimeout(() => { if (shown === 'works' && !viewed) loadWorks(); else if (shown !== 'usage') loadToday(); }, 800); },
    /** The summary opens by itself once a day. */
    firstVisit() { let last; try { last = localStorage.getItem('today-seen'); localStorage.setItem('today-seen', iso()); } catch {} if (last !== iso()) tab('today'); else loadToday(); },
  };
}
