// Is a project's identity file still true? Run this before any design, video, picture or copy:
//   node brand-check.mjs "<project folder>"
// Prints OK, or the style files that changed after BRAND.md was written. The desk uses the same check.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
export const brandFile = dirs => dirs.flatMap(d => ['BRAND.md', '.BRAND.md'].map(f => path.join(d, f))).find(f => fs.existsSync(f));
// Files that changed after the identity file was written: those it names, and any style, font or logo file beside them
// (a new site.css, say). Checked every time a project is called, so an old look is never passed on in silence.
const STYLE = /\.(css|scss|less)$|(theme|colou?r|token|font|brand|logo|favicon)[\w.-]*\.(dart|js|jsx|ts|tsx|json|php|html|svg|png)$/i;
export function newer(card, dirs) {
  let t; try { t = fs.statSync(card.file).mtimeMs; } catch { return []; }
  const look = read(card.file).replace(/^## (Voice|Real screens|Never)[\s\S]*?(?=^## |(?![\s\S]))/gm, ''); // page texts change daily, the look does not
  const names = new Set([...look.matchAll(/`([\w./ -]+\.(?:css|scss|dart|js|jsx|tsx|ts|php|html|svg|png))`/g)].map(m => m[1].trim()).filter(n => !/^docs\//.test(n)));
  const out = new Set(), changed = f => { try { return fs.statSync(f).mtimeMs > t + 1000; } catch { return false; } };
  for (const d of dirs) for (const n of names) {
    if (changed(path.join(d, n))) out.add(n);
    const dir = path.posix.dirname(n); let near = [];
    if (STYLE.test(n)) try { near = fs.readdirSync(path.join(d, dir)).filter(f => STYLE.test(f)); } catch {}
    for (const f of near) { const k = path.posix.join(dir, f); if (changed(path.join(d, k))) out.add(k); }
  }
  return [...out];
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const dirs = process.argv.slice(2);
  if (!dirs.length) { console.log('Usage: node brand-check.mjs "<project folder>"'); process.exit(2); }
  const file = brandFile(dirs);
  if (!file) { console.log('NO IDENTITY FILE in ' + dirs.join(', ') + '. Make BRAND.md from the real code first.'); process.exit(1); }
  const l = newer({ file }, dirs);
  console.log(l.length ? `OLD: ${file}\nChanged after it was written:\n- ${l.join('\n- ')}\nOpen these files, correct the identity file (fonts, sizes, weights, colours, curves, buttons, logo), save it, then start.` : `OK: ${file} is up to date.`);
  process.exit(l.length ? 1 : 0);
}
