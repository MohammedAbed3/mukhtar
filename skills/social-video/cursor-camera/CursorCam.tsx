// Moving cursor + camera that follows it. Everything is a pure function of time (seconds), so any frame renders alone.
// World = the page/screen being shown, in its own pixels. Stage = the video frame.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

export type Stop = {
  at: number;          // second the cursor ARRIVES (a click lands exactly here)
  x: number; y: number; // world pixels
  travel?: number;     // seconds of movement, default from distance (0.35 to 0.9)
  click?: boolean;
  zoom?: number;       // camera zoom once there; 1 = whole world fits the stage width
  cam?: [number, number]; // look here instead of at the cursor
  say?: string;        // short label beside the cursor
};
type World = {w: number; h: number};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// damped spring step, 0 -> 1, never bounces
const step = (tau: number, w: number) => (tau <= 0 ? 0 : 1 - Math.exp(-w * tau) * (1 + w * tau));
const ease = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
const travelOf = (a: Stop, b: Stop) => b.travel ?? clamp(Math.hypot(b.x - a.x, b.y - a.y) / 1500 + 0.3, 0.35, 0.9);

export const cursorAt = (stops: Stop[], t: number) => {
  let p = {x: stops[0].x, y: stops[0].y};
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i], d = travelOf(a, b), k = clamp((t - (b.at - d)) / d);
    if (k <= 0) break;
    const e = ease(k), bow = Math.sin(Math.PI * e) * 0.09 * (i % 2 ? 1 : -1); // slight arc, like a hand
    p = {x: a.x + (b.x - a.x) * e - (b.y - a.y) * bow, y: a.y + (b.y - a.y) * e + (b.x - a.x) * bow};
  }
  return p;
};

export const cameraAt = (stops: Stop[], t: number, world: World, stage: World) => {
  const fit = stage.w / world.w, at = (s: Stop) => s.cam ?? [s.x, s.y];
  let [x, y] = at(stops[0]), z = Math.log(stops[0].zoom ?? 1), pz = z;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    // starts a moment after the cursor: the eye follows the hand
    const k = step(t - (b.at - travelOf(a, b) + 0.06), 6.5), nz = Math.log(b.zoom ?? Math.exp(pz));
    x += (at(b)[0] - at(a)[0]) * k; y += (at(b)[1] - at(a)[1]) * k; z += (nz - pz) * k; pz = nz;
  }
  const s = fit * Math.exp(z), hw = stage.w / 2 / s, hh = stage.h / 2 / s;
  // never show outside the page
  const inside = (v: number, half: number, size: number) => (half * 2 >= size ? size / 2 : clamp(v, half, size - half));
  return {x: inside(x, hw, world.w), y: inside(y, hh, world.h), s};
};

/** 0 -> 1 after the click number `n` (0 = first click). Drive the interface with it. */
export const useClick = (stops: Stop[], n: number, speed = 14) => {
  const t = useCurrentFrame() / useVideoConfig().fps, c = stops.filter(s => s.click)[n];
  return c ? step(t - c.at, speed) : 0;
};

export const CursorCam: React.FC<{
  stops: Stop[]; world: World; stage?: World; top?: number; left?: number; radius?: number;
  color?: string; labelColor?: string; size?: number; font?: string; background?: string; children: React.ReactNode;
}> = ({stops, world, stage, top = 0, left, radius = 0, color = '#ff7a1a', labelColor = '#fff', size = 64, font, background = '#fff', children}) => {
  const {fps, width, height} = useVideoConfig(), t = useCurrentFrame() / fps;
  const st = stage ?? {w: width, h: height}, cam = cameraAt(stops, t, world, st), p = cursorAt(stops, t), q = cursorAt(stops, t - 1 / 60);
  const sx = (p.x - cam.x) * cam.s + st.w / 2, sy = (p.y - cam.y) * cam.s + st.h / 2;
  const lean = clamp((p.x - q.x) * cam.s * 0.35, -12, 12);
  const clicks = stops.filter(s => s.click), press = clicks.reduce((m, c) => Math.max(m, Math.exp(-(((t - c.at) / 0.06) ** 2))), 0);
  const now = [...stops].reverse().find(s => t >= s.at - 0.05), say = now?.say;
  const next = now && stops[stops.indexOf(now) + 1], leave = now && next ? next.at - travelOf(now, next) : 1e9; // the label belongs to this stop: gone before the cursor moves on
  const sayK = now ? step(t - now.at + 0.05, 16) * clamp((leave - t) / 0.12) : 0;
  const flip = sx > st.w * 0.6; // keep the label on screen
  return <div style={{position: 'absolute', left: left ?? (width - st.w) / 2, top, width: st.w, height: st.h, overflow: 'hidden', borderRadius: radius, background}}>
    {/* `zoom` would reflow; a transform without will-change keeps text sharp */}
    <div style={{position: 'absolute', left: 0, top: 0, width: world.w, height: world.h, transformOrigin: '0 0', transform: `translate(${st.w / 2}px,${st.h / 2}px) scale(${cam.s}) translate(${-cam.x}px,${-cam.y}px)`}}>{children}</div>
    {clicks.map((c, i) => {const k = clamp((t - c.at) / 0.5); if (t < c.at || k >= 1) return null;
      return <div key={i} style={{position: 'absolute', left: (c.x - cam.x) * cam.s + st.w / 2, top: (c.y - cam.y) * cam.s + st.h / 2, width: 190, height: 190, borderRadius: 190, border: `7px solid ${color}`, boxSizing: 'border-box', opacity: 1 - k, transform: `translate(-50%,-50%) scale(${0.15 + 0.85 * (1 - (1 - k) ** 3)})`}} />;})}
    <div style={{position: 'absolute', left: sx, top: sy, transformOrigin: '0 0', transform: `rotate(${lean}deg) scale(${1 - press * 0.18})`}}>
      <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', marginLeft: -size * 0.14, marginTop: -size * 0.1, filter: 'drop-shadow(0 8px 12px #0006)'}}><path d="M3.400 2.400l16.800 7.300c.9.4.8 1.700-.1 2l-6.700 2-2.700 6.500c-.4.900-1.700.8-2-.1z" fill={color} stroke={labelColor} strokeWidth={1.7} strokeLinejoin="round" /></svg>
      {say && <div style={{position: 'absolute', top: size * 0.85, [flip ? 'right' : 'left']: size * (flip ? 0.1 : 0.6), padding: '8px 26px 12px', borderRadius: 60, background: color, color: labelColor, fontFamily: font, fontWeight: 800, fontSize: size * 0.58, lineHeight: 1.4, whiteSpace: 'nowrap', direction: /[\u0590-\u08ff]/.test(say) ? 'rtl' : 'ltr', opacity: sayK, transform: `scale(${0.85 + 0.15 * sayK})`, transformOrigin: flip ? '100% 0' : '0 0', boxShadow: '0 14px 30px #0004'}}>{say}</div>}
    </div>
  </div>;
};

export const Full: React.FC<{c: string; children: React.ReactNode}> = ({c, children}) => <AbsoluteFill style={{background: c, overflow: 'hidden'}}>{children}</AbsoluteFill>;
