// The row of video tools above "ابعت". It shows when the chat is with the video maker or the text mentions them.
import { T, EN, count } from '/i18n.js';
import { GROUPS as RAW, clean } from '/video.js';
const GROUPS = RAW.map(g => ({ ...g, label: T(g.label), items: g.items.map(i => [i[0], T(i[1]), T(i[2]), i[3]]) })), say = (g, v) => g.items.filter(i => [v].flat().includes(i[0])).map(i => i[1]).join(' + ');
const length = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const KEY = 'video-last', swatch = colors => { const s = el('span', { className: 'sw' }); for (const c of colors?.length ? colors : ['#c3cae6', '#dfe4f5']) { const i = el('i'); i.style.background = c; s.append(i); } return s; };
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export function videoBar(row, menu, { projects, text, music }) {
  const player = new Audio(); let playing = null;
  const hush = () => { player.pause(); playing?.setAttribute('aria-pressed', 'false'); playing = null; };
  player.onended = hush;
  let v = null, chat, openKey = null, titles = null;
  const names = () => projects().map(p => p.name);
  const typed = () => { const t = text(); return t.length === 1 ? t[0] : ''; }; // one "#project" in the message is enough
  // The identity file says which Arabic the project speaks: picking the project switches to it. It can still be changed after.
  const arabic = name => { const a = projects().find(p => p.name === name)?.arabic; if (a && !v.langs.includes(a)) v.langs = clean({ langs: v.langs.map(l => ['ps', 'ar', 'eg'].includes(l) ? a : l) }, []).langs; };
  let seen = '';
  const set = (k, x) => { v[k] = x; if (k === 'project') arabic(seen = x); if (k === 'music' && x === 'none') { v.song = ''; const no = menu.querySelector('.songs input'); if (no) no.checked = true; } try { localStorage.setItem(KEY, JSON.stringify({ ...v, project: '' })); } catch {} draw(); };
  const close = focus => { const k = openKey; openKey = null; menu.hidden = true; hush(); draw(); if (focus) row.querySelector(`[data-k="${k}"]`)?.focus(); };
  const option = (g, id, title, sub, icon) => {
    const on = g.multi ? v[g.key].includes(id) : v[g.key] === id;
    const box = el('input', { type: g.multi ? 'checkbox' : 'radio', name: 'v-' + g.key, checked: on, value: id });
    box.onchange = () => {
      if (!g.multi) return set(g.key, id);
      const l = box.checked ? [...v[g.key], id] : v[g.key].filter(x => x !== id);
      if (!l.length) { box.checked = true; return; } // at least one
      set(g.key, clean({ ...v, [g.key]: l }, names())[g.key]);
    };
    return el('label', { onclick: e => { if (!g.multi && e.detail && !g.more) setTimeout(() => close(true)); } }, box, icon, el('b', { textContent: title }), el('small', { dir: 'auto', textContent: sub || '' }));
  };
  const list = (g, items) => el('fieldset', {}, el('legend', { textContent: g.label + (g.multi ? T(' (بتقدر تختار أكثر من واحد)') : '') }), ...items);
  function fill(k) {
    if (k === 'project') menu.replaceChildren(list({ label: T('لأي مشروع؟') }, [option({ key: 'project' }, '', T('بدون مشروع'), T('أو اذكره بالرسالة')), ...projects().map(p => option({ key: 'project' }, p.name, p.name, p.old ? T('الشكل تغيّر، الهوية بتتحدّث أول') : p.card ? T('إله ملف هوية') : T('بدون ملف هوية'), swatch(p.colors)))]));
    else menu.replaceChildren(...GROUPS.filter(g => k === 'more' ? g.more : g.key === k).map(g => list(g, g.items.map(i => option(g, i[0], i[1], i[2])))));
    if (k === 'music') songs();
    const btn = row.querySelector(`[data-k="${k}"]`); menu.hidden = false; menu.scrollTop = 0; btn.setAttribute('aria-expanded', 'true');
    (menu.querySelector('input:checked') || menu.querySelector('input')).focus();
  }
  // One named track instead of a mood: listen, then pick.
  async function songs() {
    let l = []; try { l = await music(); titles = new Map(l.map(s => [s.id, s.title])); } catch {} if (openKey !== 'music') return;
    if (!l.length) return menu.append(el('p', { className: 'hint', textContent: T('بدك تختار مقطع بالاسم؟ حط ملفات الموسيقى بـ library/sounds/raw/music، وبعدها شغّل: python tools/sounds.py index') }));
    const row1 = (s, text, sub) => { const box = el('input', { type: 'radio', name: 'v-song', checked: (v.song || '') === s, value: s });
      box.onchange = () => { v.song = s; if (s && v.music === 'none') { v.music = 'soft'; menu.querySelector('input[value=soft]').checked = true; } set('song', s); };
      const play = s && el('button', { type: 'button', className: 'play', ariaLabel: T`اسمع ${text}`, onclick: () => { const same = playing === play; hush(); if (same) return; player.src = '/song?id=' + encodeURIComponent(s); player.play().then(() => {}, () => hush()); playing = play; play.setAttribute('aria-pressed', 'true'); } });
      return el('div', { className: 'song' }, el('label', {}, box, el('b', { dir: 'auto', textContent: text }), el('small', { dir: 'auto', textContent: sub })), play); };
    menu.append(el('fieldset', { className: 'songs' }, el('legend', { textContent: T('مقطع معيّن') }), row1('', T('الموظف بختار المقطع'), ''), ...l.map(s => row1(s.id, s.title, [(EN ? s.feel : s.use)?.[0] || s.feel?.[0] || '', length(s.length), s.licence].filter(Boolean).join(' · ')))));
  }
  const button = (k, label, value, icon) => {
    const b = el('button', { type: 'button', onclick: () => { if (openKey === k) return close(); openKey = k; draw(); fill(k); } }, icon, el('span', { textContent: label }), value && el('b', { textContent: value }));
    b.dataset.k = k; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', openKey === k); return b;
  };
  const many = g => { const l = v[g.key]; return g.multi && l.length > 2 ? `${say(g, l[0])} +${l.length - 1}` : say(g, l); };
  function draw() {
    if (!v) return;
    if (v.song && !titles) { titles = new Map(); music().then(l => { titles = new Map(l.map(s => [s.id, s.title])); if (!openKey) draw(); }, () => {}); }
    if (!v.project && typed() !== seen) { seen = typed(); arabic(seen); }
    const name = v.project || typed(), p = projects().find(p => p.name === name), extra = GROUPS.filter(g => g.more && v[g.key] !== g.def).length;
    row.replaceChildren(button('project', T('المشروع'), name || T('اختار'), p && swatch(p.colors)), ...GROUPS.filter(g => !g.more).map(g => button(g.key, g.label, g.key === 'music' && v.song ? titles?.get(v.song) || T('مقطع معيّن') : many(g))), button('more', T('كمان'), extra ? String(extra) : ''));
    if (p?.old) row.append(el('small', { className: 'old', textContent: T('شكل المشروع تغيّر: رح يحدّث ملف الهوية أول، وبعدها يبدأ') }));
    const n = new Set(v.sizes.map(s => ['tiktok', 'reels', 'shorts'].includes(s) ? 't' : s)).size * v.langs.length;
    if (v.stage === 'full' && n > 1) row.append(el('small', { textContent: count(n, ['نسخة', 'نسختين', 'نسخ', 'نسخة'], 'version') }));
  }
  document.addEventListener('pointerdown', e => { if (openKey && !menu.contains(e.target) && !row.contains(e.target)) close(); });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(true); } });
  return {
    /** Shows the tools for this chat, or hides them. */
    show(c, on) {
      if (!on) { row.hidden = menu.hidden = true; openKey = null; return; }
      if (!v || chat !== c.id) { chat = c.id; v = clean(c.video || saved(), names()); }
      row.hidden = false; draw();
    },
    /** Project colours were read again. */
    refresh() { if (!row.hidden && !openKey) draw(); },
    value: () => row.hidden ? undefined : clean({ ...v, project: v.project || typed() }, names()),
    close,
  };
}
