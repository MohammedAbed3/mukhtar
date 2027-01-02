// The page is written in Arabic; the Arabic text itself is the key of the English one in en.js.
import { inEnglish } from '/en.js';
export const EN = document.documentElement.lang === 'en', LOCALE = EN ? 'en-GB' : 'ar-u-nu-latn', COMMA = EN ? ', ' : '، ';
/** T('نص') or T`نص ${value}`. */
export function T(s, ...v) {
  if (typeof s === 'string') return EN ? inEnglish(s) : s;
  const key = s.reduce((a, x, i) => a + (i ? `{${i - 1}}` : '') + x, '');
  return (EN ? inEnglish(key) : key).replace(/\{(\d)\}/g, (_, n) => v[n]);
}
/** Keeps the choice for the next visits and loads the page again in that language. */
export function setLanguage(l) { document.cookie = `ui=${l}; path=/; max-age=31536000; samesite=strict`; location.reload(); }
/** "3 files": Arabic needs one, two, few and many; English one and many. */
export const count = (n, ar, en) => EN ? `${n} ${en}${n === 1 ? '' : 's'}` : n === 1 ? ar[0] : n === 2 ? ar[1] : n < 11 ? `${n} ${ar[2]}` : `${n} ${ar[3]}`;
