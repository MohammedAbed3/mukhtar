// Fonts from public/fonts/<slug>/ (made by Assistant/tools/fonts.py), so a render never waits for the internet.
import {useSyncExternalStore} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
// Text is measured to fit its width, so pieces draw again once the real font is there, and only then is the frame taken.
let loaded = 0; const wake = new Set<() => void>(), sub = (f: () => void) => {wake.add(f); return () => {wake.delete(f);};};
export const useFonts = () => useSyncExternalStore(sub, () => loaded);
type Face = {weight: string; file: string; range?: string};
/** Loads a font folder and returns its CSS family name. Call it once, outside components. */
export const localFont = (slug: string, family: string) => {
  const h = delayRender(`font ${slug}`, {timeoutInMilliseconds: 60000, retries: 2}), dir = `fonts/${slug}`;
  (async () => {
    const r = await fetch(staticFile(`${dir}/font.json`)); if (!r.ok) throw new Error(`public/${dir} is missing: python tools/fonts.py --to <video>/public/fonts ${slug}`);
    const {faces} = (await r.json()) as {faces: Face[]};
    await Promise.all(faces.map(async f => (document.fonts as unknown as Set<FontFace>).add(await new FontFace(family, `url(${staticFile(`${dir}/${f.file}`)}) format('woff2')`, {weight: f.weight, unicodeRange: f.range ?? 'U+0-10FFFF'}).load())));
    loaded++; wake.forEach(f => f());
    for (let i = 0; i < 5; i++) await null; // React redraws in between. No timer: browsers slow timers down in a tab that is not in front
  })().then(() => continueRender(h), cancelRender);
  return `"${family}"`;
};
