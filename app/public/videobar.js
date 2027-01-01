// The row of video tools above "ابعت". It shows when the chat is with the video maker or the text mentions them.
import { GROUPS, clean, say } from '/video.js';
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const KEY = 'video-last', swatch = colors => { const s = el('span', { className: 'sw' }); for (const c of colors?.length ? colors : ['#c3cae6', '#dfe4f5']) { const i = el('i'); i.style.background = c; s.append(i); } return s; };
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export function videoBar(row, menu, { projects, text }) {
  let v = null, chat, openKey = null;
  const names = () => projects().map(p => p.name);
  const typed = () => { const t = text(); return t.length === 1 ? t[0] : ''; }; // one "#project" in the message is enough
  // The identity file says which Arabic the project speaks: picking the project switches to it. It can still be changed after.
  const arabic = name => { const a = projects().find(p => p.name === name)?.arabic; if (a && !v.langs.includes(a)) v.langs = clean({ langs: v.langs.map(l => ['ps', 'ar', 'eg'].includes(l) ? a : l) }, []).langs; };
  let seen = '';
  const set = (k, x) => { v[k] = x; if (k === 'project') arabic(seen = x); try { localStorage.setItem(KEY, JSON.stringify({ ...v, project: '' })); } catch {} draw(); };
  const close = focus => { const k = openKey; openKey = null; menu.hidden = true; draw(); if (focus) row.querySelector(`[data-k="${k}"]`)?.focus(); };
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
  const list = (g, items) => el('fieldset', {}, el('legend', { textContent: g.label + (g.multi ? ' (بتقدر تختار أكثر من واحد)' : '') }), ...items);
  function fill(k) {
    if (k === 'project') menu.replaceChildren(list({ label: 'لأي مشروع؟' }, [option({ key: 'project' }, '', 'بدون مشروع', 'أو اذكره بالرسالة'), ...projects().map(p => option({ key: 'project' }, p.name, p.name, p.old ? 'الشكل تغيّر، الهوية بتتحدّث أول' : p.card ? 'إله ملف هوية' : 'بدون ملف هوية', swatch(p.colors)))]));
    else menu.replaceChildren(...GROUPS.filter(g => k === 'more' ? g.more : g.key === k).map(g => list(g, g.items.map(i => option(g, i[0], i[1], i[2])))));
    const btn = row.querySelector(`[data-k="${k}"]`); menu.hidden = false; menu.scrollTop = 0; btn.setAttribute('aria-expanded', 'true');
    (menu.querySelector('input:checked') || menu.querySelector('input')).focus();
  }
  const button = (k, label, value, icon) => {
    const b = el('button', { type: 'button', onclick: () => { if (openKey === k) return close(); openKey = k; draw(); fill(k); } }, icon, el('span', { textContent: label }), value && el('b', { textContent: value }));
    b.dataset.k = k; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', openKey === k); return b;
  };
  const many = g => { const l = v[g.key]; return g.multi && l.length > 2 ? `${say(g, l[0])} +${l.length - 1}` : say(g, l); };
  function draw() {
    if (!v) return;
    if (!v.project && typed() !== seen) { seen = typed(); arabic(seen); }
    const name = v.project || typed(), p = projects().find(p => p.name === name), extra = GROUPS.filter(g => g.more && v[g.key] !== g.def).length;
    row.replaceChildren(button('project', 'المشروع', name || 'اختار', p && swatch(p.colors)), ...GROUPS.filter(g => !g.more).map(g => button(g.key, g.label, many(g) )), button('more', 'كمان', extra ? String(extra) : ''));
    if (p?.old) row.append(el('small', { className: 'old', textContent: 'شكل المشروع تغيّر: رح يحدّث ملف الهوية أول، وبعدها يبدأ' }));
    const n = new Set(v.sizes.map(s => ['tiktok', 'reels', 'shorts'].includes(s) ? 't' : s)).size * v.langs.length;
    if (v.stage === 'full' && n > 1) row.append(el('small', { textContent: n === 2 ? 'نسختين' : n < 11 ? `${n} نسخ` : `${n} نسخة` }));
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
