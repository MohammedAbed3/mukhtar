// One video, many versions: every shape and language from the same scenes.
import React, {createContext, useContext} from 'react';
import {Composition, useVideoConfig} from 'remotion';
import {useFonts} from './fonts';

export const SHAPES = {'9x16': [1080, 1920], '16x9': [1920, 1080], '4x5': [1080, 1350], '1x1': [1080, 1080]} as const;
export type Shape = keyof typeof SHAPES;
export type Box = {x: number; y: number; w: number; h: number};
// Space the apps cover with their own buttons and captions. 9:16 takes the strictest of TikTok, Reels and Shorts.
const SAFE: Record<Shape, {t: number; r: number; b: number; l: number}> = {
  '9x16': {t: 220, r: 130, b: 420, l: 70}, '16x9': {t: 60, r: 96, b: 100, l: 96}, '4x5': {t: 70, r: 70, b: 90, l: 70}, '1x1': {t: 60, r: 60, b: 70, l: 60},
};

const BoxCtx = createContext<Box | null>(null), LangCtx = createContext('ps');
/** Size of the zone a piece sits in, or of the whole frame. The kit measures itself with it. */
export const useBox = () => {useFonts(); const z = useContext(BoxCtx), v = useVideoConfig(); return {w: z?.w ?? v.width, h: z?.h ?? v.height, zoned: !!z};};
export const useLang = () => {const lang = useContext(LangCtx); return {lang, rtl: isRtl(lang)};};
const isRtl = (l: string) => ['ps', 'ar', 'eg'].includes(l);
export const textRtl = (s: string) => /[\u0590-\u08ff]/.test(s);

/** Zones of the frame. `head` = words, `stage` = screen, phone or cursor scene, `all` = inside the safe area. `split` is true when they sit side by side. */
export const useZones = () => {
  const {width: W, height: H} = useVideoConfig(), {rtl} = useLang();
  const shape = (Object.keys(SHAPES) as Shape[]).find(k => SHAPES[k][0] === W && SHAPES[k][1] === H) ?? '9x16', m = SAFE[shape];
  const all: Box = {x: m.l, y: m.t, w: W - m.l - m.r, h: H - m.t - m.b};
  if (shape === '16x9') { // words on the side where reading starts
    const hw = all.w * 0.4, gap = all.w * 0.04, sw = all.w - hw - gap;
    return {shape, all, split: true, head: {x: rtl ? all.x + sw + gap : all.x, y: all.y, w: hw, h: all.h}, stage: {x: rtl ? all.x : all.x + hw + gap, y: all.y, w: sw, h: all.h}};
  }
  const hh = all.h * (shape === '9x16' ? 0.3 : 0.32), gap = all.h * 0.03;
  return {shape, all, split: false, head: {x: all.x, y: all.y, w: all.w, h: hh}, stage: {x: all.x, y: all.y + hh + gap, w: all.w, h: all.h - hh - gap}};
};
/** Places children in a zone. Coordinates inside start at the zone's own corner. */
export const Zone: React.FC<{z: Box; debug?: boolean; children?: React.ReactNode}> = ({z, debug, children}) =>
  <div style={{position: 'absolute', left: z.x, top: z.y, width: z.w, height: z.h, outline: debug ? '4px dashed #ff00aa' : undefined}}><BoxCtx.Provider value={z}>{children}</BoxCtx.Provider></div>;

/** Registers one composition per language and shape: ids like "ps-9x16", "en-16x9". `seconds` may differ per language. */
export const versions = (o: {langs: string[]; shapes: Shape[]; seconds: (lang: string) => number; fps?: number; Video: React.FC<{lang: string}>}) =>
  o.langs.flatMap(lang => o.shapes.map(sh => {
    const One: React.FC = () => <LangCtx.Provider value={lang}><o.Video lang={lang} /></LangCtx.Provider>;
    return <Composition key={lang + sh} id={`${lang}-${sh}`} component={One} width={SHAPES[sh][0]} height={SHAPES[sh][1]} fps={o.fps ?? 30} durationInFrames={Math.round(o.seconds(lang) * (o.fps ?? 30))} />;
  }));
