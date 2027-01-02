import { T } from '/i18n.js';
// One look per team member, shared by the 3D office and the small portraits.
export const LOOK = {
  assistant: { name: 'المختار', shirt: '#c81e45', skin: '#e0a67c', hair: '#2b1d1a', beard: true },
  marketing: { name: 'الماركتينج', shirt: '#f08a24', skin: '#efbf98', scarf: '#f7c95c' },
  'social-designer': { name: 'مصمم السوشيال', shirt: '#e2558f', skin: '#d99a6c', hair: '#4a2c1e', beret: '#7b2f8f' },
  'social-video': { name: 'الفيديو', shirt: '#7a55d6', skin: '#e9b48c', hair: '#1f1a24', phones: true },
  'ux-designer': { name: 'مصمم الواجهات', shirt: '#1597a5', skin: '#c98a5e', hair: '#35231a', glasses: true },
  security: { name: 'الأمان', shirt: '#2c3a63', skin: '#d79c70', hair: '#17141c', cap: '#1b2547' },
  legal: { name: 'القانوني', shirt: '#33384d', skin: '#ecbb93', hair: '#6a6a73', tie: '#c81e45', glasses: true },
  accounting: { name: 'المحاسبة', shirt: '#2f9462', skin: '#e6b088', scarf: '#d7efe0', glasses: true },
  hr: { name: 'الـ HR', shirt: '#4f7fe0', skin: '#d99f76', scarf: '#c9d8fb' },
  oversight: { name: 'الرقابة', shirt: '#8a6a3f', skin: '#c68a60', hair: '#211a18', beard: true },
  reviewer: { name: 'المراجع', shirt: '#14705c', skin: '#efc19c', hair: '#8c4f2b', glasses: true },
};
const spare = { shirt: '#6b739c', skin: '#e0a67c', hair: '#2b1d1a' };
export const lookOf = id => LOOK[id] ? { ...LOOK[id], name: T(LOOK[id].name) } : { ...spare, name: id };

const NS = 'http://www.w3.org/2000/svg';
export function portrait(id, size = 34) {
  const l = lookOf(id), svg = document.createElementNS(NS, 'svg');
  const add = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); svg.append(n); };
  svg.setAttribute('viewBox', '0 0 40 40'); svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('class', 'face'); svg.setAttribute('aria-hidden', 'true');
  add('rect', { width: 40, height: 40, rx: 13, fill: l.shirt, opacity: .24 });
  add('path', { d: 'M7 40c0-8 5-12 13-12s13 4 13 12z', fill: l.shirt });
  if (l.scarf) { add('path', { d: 'M9 19a11 11 0 0 1 22 0c0 6 1 9 2 12-4 4-22 4-26 0 1-3 2-6 2-12z', fill: l.scarf }); add('ellipse', { cx: 20, cy: 19.5, rx: 7, ry: 8, fill: l.skin }); }
  else { add('rect', { x: 17, y: 24, width: 6, height: 7, rx: 3, fill: l.skin }); add('circle', { cx: 20, cy: 18, r: 9, fill: l.skin });
    add('path', { d: 'M10.6 18C10 10 14 7 20 7s10 3 9.400 11c-2-1-3-3-4-5-4 1.500-8 1.500-11 .5-.6 2-1.800 3.500-3.800 4.500z', fill: l.cap || l.beret || l.hair }); }
  if (l.beard) add('path', { d: 'M11.300 20c1 9 16.400 9 17.400 0-2 2.500-5 2.500-8.700 2.500s-6.700 0-8.700-2.500z', fill: l.hair });
  for (const x of [16.7, 23.3]) { add('circle', { cx: x, cy: 18.600, r: 1.200, fill: '#1d1a2b' }); if (l.glasses) add('circle', { cx: x, cy: 18.600, r: 2.800, fill: 'none', stroke: '#1d1a2b', 'stroke-width': .9 }); }
  add('path', { d: 'M17.500 23q2.500 2 5 0', fill: 'none', stroke: l.beard ? '#fff' : '#8a3b34', 'stroke-width': 1.200, 'stroke-linecap': 'round' });
  if (l.phones) { add('path', { d: 'M10.500 18a9.500 10.500 0 0 1 19 0', fill: 'none', stroke: '#fff', 'stroke-width': 2 }); for (const x of [8.5, 27.5]) add('rect', { x, y: 16, width: 4, height: 7, rx: 2, fill: '#fff' }); }
  return svg;
}
