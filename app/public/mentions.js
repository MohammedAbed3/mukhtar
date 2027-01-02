// "@" picks a team member, "#" picks a project, in any chat box.
import { T } from '/i18n.js';
import { lookOf, portrait } from '/look.js';
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const token = s => s.trim().replace(/\s+/g, '_');
const plain = s => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[_\s-]+/g, ' ').trim();
const LETTER = /[\p{L}\p{N}\p{M}_]/u;

/** All names one can mention: [{kind, id, label, sub, tokens, icon}] */
export function people(team, projects) {
  return [
    ...team.map(a => ({ kind: '@', id: a.id, label: lookOf(a.id).name, sub: T(a.role), tokens: [token(lookOf(a.id).name), a.id], icon: () => portrait(a.id, 34) })),
    ...projects.map(p => ({ kind: '#', id: p.name, label: p.name, sub: p.card ? T('إله بطاقة هوية') : p.group, tokens: [token(p.name), ...(p.slug ? [p.slug] : [])], icon: () => {
      const c = el('span', { className: 'sw' }); for (const x of p.colors.length ? p.colors : ['#c3cae6', '#dfe4f5']) { const i = el('i'); i.style.background = x; c.append(i); } return c; } })),
  ];
}

/** Splits a text into plain strings and the mentions found in it (longest name wins). */
export function split(text, list) {
  const out = []; let last = 0;
  const names = list.flatMap(m => m.tokens.map(t => [m, t])).sort((a, b) => b[1].length - a[1].length);
  for (let i = 0; i < text.length; i++) {
    if (!'@#'.includes(text[i]) || i && /[a-z0-9/.:&_]/i.test(text[i - 1])) continue;
    const hit = names.find(([m, t]) => m.kind === text[i] && text.slice(i + 1, i + 1 + t.length).toLowerCase() === t.toLowerCase() && !LETTER.test(text[i + 1 + t.length] || ''));
    if (!hit) continue;
    if (i > last) out.push(text.slice(last, i));
    last = i + 1 + hit[1].length; out.push({ m: hit[0], raw: text.slice(i, last) }); i = last - 1;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
export const refs = (text, list) => [...new Map(split(text, list).filter(x => x.m).map(({ m }) => [m.kind + m.id, { kind: m.kind, id: m.id }])).values()];
export const chips = (text, list) => split(text, list).map(x => typeof x === 'string' ? x : el('span', { className: 'chip', dir: 'auto', textContent: x.raw.replaceAll('_', ' ') }));

/** Wires the menu to a textarea. Returns the key handler: true when the menu used the key. */
export function attach(box, menu, getList) {
  let items = [], at = -1, from = 0;
  const close = () => { menu.hidden = true; items = []; at = -1; box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); };
  const mark = n => { at = (n + items.length) % items.length; [...menu.children].forEach((li, i) => li.setAttribute('aria-selected', i === at)); menu.children[at].scrollIntoView({ block: 'nearest' }); box.setAttribute('aria-activedescendant', menu.children[at].id); };
  const pick = m => {
    const end = box.selectionStart, rest = box.value.slice(end).replace(/^[\p{L}\p{N}\p{M}_]+/u, ''), put = `${m.kind}${m.tokens[0]} `;
    box.value = box.value.slice(0, from) + put + rest.replace(/^ /, ''); box.selectionStart = box.selectionEnd = from + put.length; close(); box.focus(); box.dispatchEvent(new Event('input'));
  };
  const look = () => {
    const left = box.value.slice(0, box.selectionStart), hit = left.match(/(^|[^a-z0-9\/.:&_@#])([@#])([\p{L}\p{N}\p{M}_-]*)$/iu);
    if (!hit) return close();
    from = left.length - hit[3].length - 1; const q = plain(hit[3]);
    const rank = m => { const n = m.tokens.map(plain); return !q || n.some(t => t.startsWith(q)) ? 0 : n.some(t => t.includes(q) || t.replace(/(^| )ال/g, '$1').startsWith(q)) ? 1 : 9; };
    items = getList().filter(m => m.kind === hit[2]).map(m => [rank(m), m]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (!items.length || q && items.some(m => m.tokens.some(t => plain(t) === q)) && items.length === 1) return close();
    menu.replaceChildren(...items.map((m, i) => { const li = el('li', { id: `men${i}`, role: 'option', onmousedown: e => { e.preventDefault(); pick(m); } }, m.icon(), el('b', { dir: 'auto', textContent: m.label }), el('small', { textContent: m.sub || '' })); return li; }));
    menu.setAttribute('aria-label', hit[2] === '@' ? T('الموظفين') : T('المشاريع')); menu.hidden = false; box.setAttribute('aria-expanded', 'true'); mark(0);
  };
  box.addEventListener('input', look); box.addEventListener('click', look); box.addEventListener('blur', close);
  return e => {
    if (menu.hidden || e.isComposing) return false;
    if (e.key === 'ArrowDown') mark(at + 1); else if (e.key === 'ArrowUp') mark(at - 1); else if (e.key === 'Escape') close(); else if (e.key === 'Enter' && !e.shiftKey || e.key === 'Tab') pick(items[at]); else return false;
    e.preventDefault(); return true;
  };
}
/** Opens the menu from a button. */
export function insert(box, sign) { const p = box.selectionStart, before = box.value.slice(0, p), gap = before && !/\s$/.test(before) ? ' ' : ''; box.value = before + gap + sign + box.value.slice(p); box.focus(); box.selectionStart = box.selectionEnd = p + gap.length + 1; box.dispatchEvent(new Event('input')); }
