// The team's office in 3D. Busy agents type; idle ones sit back. Everything is built from simple shapes here.
import * as T from '/vendor/three.js';
import { lookOf } from '/look.js';
import { T as tr } from '/i18n.js';

const SEATS = { marketing: [-6, -4.1], 'social-designer': [-2, -4.1], 'social-video': [2, -4.1], 'ux-designer': [6, -4.1],
  security: [-6, .4], legal: [-2, .4], accounting: [2, .4], hr: [6, .4], oversight: [-4.4, 5], assistant: [0, 5], reviewer: [4.4, 5] };
const mats = new Map(), geos = new Map();
const mat = (c, glow) => { const k = c + (glow || ''); if (!mats.has(k)) mats.set(k, new T.MeshLambertMaterial({ color: c, emissive: glow || 0 })); return mats.get(k); };
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const mesh = (g, c, x, y, z, parent) => { const m = new T.Mesh(g, typeof c === 'string' ? mat(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const box = (p, w, h, d, c, x, y, z) => mesh(geo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), c, x, y, z, p);
const ball = (p, r, c, x, y, z) => mesh(geo(`s${r}`, () => new T.SphereGeometry(r, 24, 18)), c, x, y, z, p);
const tube = (p, r1, r2, h, c, x, y, z) => mesh(geo(`c${r1},${r2},${h}`, () => new T.CylinderGeometry(r1, r2, h, 24)), c, x, y, z, p);
const ring = (p, r, t, c, x, y, z, arc = Math.PI * 2) => mesh(geo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 8, 28, arc)), c, x, y, z, p);
function limb(p, a, b, r, c) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B);
  const m = mesh(geo(`l${r},${len.toFixed(2)}`, () => new T.CapsuleGeometry(r, len, 4, 12)), c, 0, 0, 0, p);
  m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m;
}

function embroidery(w, h, ground) { // cross-stitch diamonds as a texture
  const cv = document.createElement('canvas'), s = 10; cv.width = w * s; cv.height = h * s;
  const g = cv.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, cv.width, cv.height); g.lineWidth = 3; g.lineCap = 'round';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.abs(x % 12 - 6) + Math.abs(y % 12 - 6), edge = y < 2 || y > h - 3 || x < 2 || x > w - 3;
    const c = edge ? ((x + y) % 2 ? '#c81e45' : '#f2b84b') : d === 5 ? '#c81e45' : d === 3 ? '#1b2150' : d === 1 ? '#f2b84b' : d === 8 ? '#14705c' : 0;
    if (!c) continue; g.strokeStyle = c; g.beginPath(); g.moveTo(x * s + 2, y * s + 2); g.lineTo(x * s + 8, y * s + 8); g.moveTo(x * s + 8, y * s + 2); g.lineTo(x * s + 2, y * s + 8); g.stroke();
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshLambertMaterial({ map: t });
}

const PROPS = {
  marketing(d) { const m = new T.Group(); mesh(geo('horn', () => new T.CylinderGeometry(.1, .27, .5, 20)), '#f08a24', 0, 0, 0, m); tube(m, .1, .1, .14, '#ffffff', 0, .3, 0); m.position.set(.78, 1.45, .15); m.rotation.set(1.9, 0, -.5); d.add(m); },
  'social-designer'(d) { const p = tube(d, .3, .3, .05, '#fff6e8', .78, 1.21, .1); ['#c81e45', '#f2b84b', '#1597a5', '#2f9462'].forEach((c, i) => ball(d, .06, c, .78 + Math.cos(i * 1.5) * .17, 1.25, .1 + Math.sin(i * 1.5) * .17)); tube(d, .11, .1, .26, '#7b2f8f', -.82, 1.3, .05); [-.05, .04].forEach((x, i) => limb(d, [-.82 + x, 1.35, .05], [-.82 + x * 2.5, 1.7, .05], .022, ['#f2b84b', '#1597a5'][i])); },
  'social-video'(d) { [[.25, .2], [-.25, .2], [0, -.25]].forEach(([x, z]) => limb(d, [1.5, 1.35, .3], [1.5 + x, .05, .3 + z], .03, '#2b2f45')); box(d, .34, .3, .48, '#2b2f45', 1.5, 1.52, .3); const l = tube(d, .13, .13, .2, '#7a55d6', 1.5, 1.52, .62); l.rotation.x = Math.PI / 2; ball(d, .05, mat('#ff3b5c', '#a00020'), 1.62, 1.72, .3); },
  'ux-designer'(d) { const g = new T.Group(); box(g, .8, .55, .05, '#2b2f45', 0, .5, 0); box(g, .08, .3, .05, '#2b2f45', 0, .15, 0); box(g, .32, .03, .2, '#2b2f45', 0, .015, 0); box(g, .7, .08, .02, '#1597a5', 0, .68, .03); box(g, .32, .28, .02, '#f2b84b', -.18, .45, .03); box(g, .28, .12, .02, '#ffffff', .18, .53, .03); box(g, .28, .12, .02, '#ffffff', .18, .37, .03); g.position.set(.74, 1.16, .1); g.rotation.y = .25; d.add(g); },
  security(d) { const s = new T.Shape(); s.moveTo(0, .34); s.quadraticCurveTo(.16, .26, .27, .26); s.quadraticCurveTo(.29, -.14, 0, -.34); s.quadraticCurveTo(-.29, -.14, -.27, .26); s.quadraticCurveTo(-.16, .26, 0, .34); const g = geo('shield', () => new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false })); mesh(g, '#4f7fe0', .76, 1.52, .1, d); limb(d, [.66, 1.52, .2], [.73, 1.43, .2], .025, '#ffffff'); limb(d, [.73, 1.43, .2], [.88, 1.62, .2], .025, '#ffffff'); },
  legal(d) { tube(d, .18, .22, .06, '#d79a2b', .76, 1.2, .1); tube(d, .025, .025, .62, '#d79a2b', .76, 1.5, .1); box(d, .62, .035, .035, '#d79a2b', .76, 1.8, .1); [-.28, .28].forEach(x => { limb(d, [.76 + x, 1.78, .1], [.76 + x, 1.58, .1], .01, '#d79a2b'); tube(d, .14, .07, .06, '#f2b84b', .76 + x, 1.54, .1); }); ['#8a2b3c', '#33406f', '#14705c'].forEach((c, i) => box(d, .42 - i * .04, .09, .3, c, -.8, 1.21 + i * .09, .1)); },
  accounting(d) { [[.66, 4], [.86, 7], [.76, 2]].forEach(([x, n], k) => { for (let i = 0; i < n; i++) tube(d, .09, .09, .045, i % 2 ? '#f2b84b' : '#e0a02f', x, 1.19 + i * .05, k === 2 ? .3 : .1); }); box(d, .28, .05, .38, '#2b2f45', -.8, 1.19, .1); box(d, .2, .02, .08, '#a8e6c5', -.8, 1.22, 0); },
  hr(d) { ['#f2b84b', '#c81e45', '#14705c', '#4f7fe0'].forEach((c, i) => box(d, .09, .42, .32, c, .6 + i * .11, 1.38, .1)); tube(d, .1, .09, .2, '#ffffff', -.8, 1.27, .1); ball(d, .1, '#c81e45', -.8, 1.47, .1); },
  oversight(d) { const b = box(d, .42, .03, .56, '#8a6a3f', .76, 1.2, .1); box(d, .35, .02, .46, '#ffffff', .76, 1.22, .12); [0, .12, .24].forEach(z => box(d, .22, .02, .03, '#14705c', .78, 1.235, z)); [-.9, -.7].forEach(x => { const t = tube(d, .09, .11, .3, '#2b2f45', x, 1.27, .1); t.rotation.x = Math.PI / 2; }); },
  reviewer(d) { const r = ring(d, .19, .035, '#2b2f45', .78, 1.58, .1); tube(d, .17, .17, .015, '#cfe9ff', .78, 1.58, .1).rotation.x = Math.PI / 2; limb(d, [.78, 1.37, .1], [.78, 1.2, .1], .035, '#c81e45'); box(d, .4, .1, .32, '#ffffff', -.8, 1.21, .1); limb(d, [-.9, 1.28, .12], [-.83, 1.28, .2], .022, '#14705c'); limb(d, [-.83, 1.28, .2], [-.68, 1.28, .02], .022, '#14705c'); },
  assistant(d) { tube(d, .14, .1, .18, '#c81e45', -1.02, 1.25, .1); ball(d, .2, '#2f9462', -1.02, 1.47, .1); ball(d, .13, '#3fb37a', -.9, 1.6, .15); box(d, .3, .03, .4, '#ffffff', 1, 1.18, .1); tube(d, .09, .08, .18, '#f2b84b', .72, 1.26, .3); },
};

function person(id, big) {
  const l = lookOf(id), g = new T.Group(); g.userData.id = id;
  const wide = big ? 2.9 : 2.3, top = big ? '#8d5a34' : '#c99562';
  const d = new T.Group(); g.add(d);
  box(d, wide, .1, 1.15, top, 0, 1.11, .1); box(d, wide - .16, .72, .06, l.shirt, 0, .68, .58); [-1, 1].forEach(s => box(d, .08, 1.06, 1, '#f4efe6', s * (wide / 2 - .1), .53, .1));
  box(d, .78, .04, .5, '#c9cfe0', 0, 1.18, .08);
  const lid = new T.Group(); lid.position.set(0, 1.19, .33); lid.rotation.x = .28; d.add(lid);
  box(lid, .78, .52, .03, '#e6e9f4', 0, .26, 0); const logo = tube(lid, .07, .07, .01, l.shirt, 0, .27, .02); logo.rotation.x = Math.PI / 2;
  const screen = new T.MeshLambertMaterial({ color: '#20263f', emissive: '#000' }); box(lid, .7, .44, .01, screen, 0, .27, -.02).castShadow = false;
  PROPS[id]?.(d);
  // chair
  tube(g, .36, .36, .1, '#3a4372', 0, .66, -.95); tube(g, .05, .05, .55, '#8d94b5', 0, .35, -.95); tube(g, .36, .4, .06, '#3a4372', 0, .06, -.95);
  box(g, .72, .8, .1, '#3a4372', 0, 1.25, -1.35);
  // body
  const body = new T.Group(); body.position.set(0, .7, -.9); g.add(body);
  const torso = mesh(geo('torso', () => new T.CapsuleGeometry(.34, .42, 6, 20)), l.shirt, 0, .48, 0, body); torso.scale.z = .8;
  if (l.tie) { const s = box(body, .2, .34, .04, '#ffffff', 0, .72, .25); s.rotation.x = -.2; const t = box(body, .075, .36, .04, l.tie, 0, .66, .285); t.rotation.x = -.14; }
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .37, .78, 0); body.add(a); limb(a, [0, 0, 0], [s * .06, -.26, .32], .095, l.shirt); limb(a, [s * .06, -.26, .32], [-s * .14, -.22, .72], .08, l.shirt); ball(a, .1, l.skin, -s * .15, -.21, .8); return a; });
  const head = new T.Group(); head.position.set(0, 1.42, .02); body.add(head);
  tube(body, .12, .13, .2, l.skin, 0, 1.02, 0); ball(head, .42, l.skin, 0, 0, 0);
  const eyes = [-.15, .15].map(x => { const e = ball(head, .05, '#1d1a2b', x, .02, .395); e.castShadow = false; return e; });
  const smile = ring(head, .1, .018, l.beard ? '#ffffff' : '#9a443c', 0, -.1, .4, Math.PI); smile.rotation.set(.25, 0, Math.PI); smile.position.z = .395;
  const cap = (r, c, arc, tilt) => { const m = mesh(geo(`cap${r},${arc}`, () => new T.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, arc)), c, 0, 0, 0, head); m.rotation.x = tilt; return m; };
  if (l.scarf) { ball(head, .475, l.scarf, 0, .01, -.1); const n = mesh(geo('drape', () => new T.CylinderGeometry(.24, .42, .36, 24)), l.scarf, 0, -.44, -.01, head); n.scale.z = .85; }
  else { [-.42, .42].forEach(x => ball(head, .08, l.skin, x, -.02, 0)); if (l.hair) cap(.45, l.hair, 1.5, -.42); }
  if (l.beard) { const b = mesh(geo('beard', () => new T.SphereGeometry(.44, 28, 12, 0, Math.PI * 2, 2.05, 1.1)), l.hair, 0, 0, .01, head); b.scale.set(1, 1.04, 1); smile.position.z = .41; smile.position.y = -.13; }
  if (l.beret) { const b = ball(head, .4, l.beret, .06, .34, -.05); b.scale.set(1.15, .42, 1.1); b.rotation.z = -.2; ball(head, .05, l.beret, .1, .53, -.05); }
  if (l.cap) { cap(.475, l.cap, 1.3, -.12); const p = tube(head, .32, .32, .04, l.cap, 0, .16, .36); p.rotation.x = .12; ball(head, .06, '#f2b84b', 0, .3, .37); }
  if (l.glasses) { [-.15, .15].forEach(x => ring(head, .11, .018, '#1d1a2b', x, .02, .42)); box(head, .08, .02, .02, '#1d1a2b', 0, .03, .43); }
  if (l.phones) { ring(head, .48, .045, '#ffffff', 0, 0, 0, Math.PI); [-.47, .47].forEach(x => { const e = tube(head, .15, .15, .12, '#ffffff', x, -.02, 0); e.rotation.z = Math.PI / 2; }); }
  return Object.assign(g, { parts: { body, head, arms, eyes, screen }, seed: id.length * 1.7 + id.charCodeAt(0) });
}

function room(scene) {
  const plank = '#ecd9bd'; box(scene, 18.6, .5, 15.4, '#c9a77c', 0, -.27, .5); for (let i = 0; i < 11; i++) box(scene, 18.4, .03, 1.34, i % 2 ? plank : '#e6d0b0', 0, 0, -6.45 + i * 1.39);
  box(scene, 18.6, 5, .3, '#c3cbf0', 0, 2.3, -7.35); box(scene, .3, 5, 15.7, '#aeb8e6', -9.45, 2.3, .35);
  box(scene, 18.6, .3, .06, '#1b2150', 0, .17, -7.18); box(scene, .06, .3, 15.4, '#1b2150', -9.27, .17, .5);
  const hang = mesh(new T.PlaneGeometry(4.6, 2.5), embroidery(49, 27, '#fbf4e6'), -5.6, 3, -7.16, scene); hang.castShadow = false; tube(scene, .06, .06, 5, '#8d5a34', -5.6, 4.3, -7.1).rotation.z = Math.PI / 2;
  const rug = mesh(new T.PlaneGeometry(12.6, 3.5), embroidery(121, 37, '#f6e9d3'), 0, .03, 4.9, scene); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // board with plan notes
  box(scene, 4.2, 2.3, .1, '#8d5a34', .6, 3, -7.14); box(scene, 4, 2.1, .1, '#ffffff', .6, 3, -7.1); ['#f2b84b', '#f58ba3', '#9fd9c4', '#a9bcf7', '#f2b84b', '#9fd9c4'].forEach((c, i) => box(scene, .62, .62, .03, c, -.7 + (i % 3) * 1.1, 3.45 - Math.floor(i / 3) * .9, -7.03).rotation.z = (i % 2 ? .06 : -.05));
  // shelf
  box(scene, 3.6, .12, .6, '#8d5a34', 6.6, 2.4, -6.9); box(scene, 3.6, .12, .6, '#8d5a34', 6.6, 3.7, -6.9);
  const bc = ['#c81e45', '#1b2150', '#f2b84b', '#14705c', '#7a55d6', '#f08a24']; for (let i = 0; i < 17; i++) { const h = .55 + (i * 7 % 4) * .09, up = i > 8; box(scene, .17, h, .4, bc[i % 6], 5.1 + (i % 9) * .22 + (up ? 1 : 0), (up ? 3.76 : 2.46) + h / 2, -6.9); } ball(scene, .24, '#4f7fe0', 7.9, 2.74, -6.9); 
  // windows
  for (const z of [-3.9, 1, 5.5]) { box(scene, .1, 2.5, 3.1, '#ffffff', -9.28, 2.9, z); box(scene, .1, 2.2, 2.8, mat('#9fd4f5', '#3f7fa8'), -9.25, 2.9, z); box(scene, .12, 2.2, .08, '#ffffff', -9.22, 2.9, z); box(scene, .4, .1, 3.3, '#ffffff', -9.15, 1.6, z); }
  for (const [x, z, s] of [[-8.3, -6.2, 1.2], [8.4, 7, 1], [-8.3, 7.2, 1.1]]) { const p = new T.Group(); tube(p, .42, .3, .65, '#c81e45', 0, .33, 0); for (let i = 0; i < 7; i++) { const a = i * .9, f = ball(p, .3, i % 2 ? '#2f9462' : '#3fb37a', Math.cos(a) * .32, 1.1 + (i % 3) * .28, Math.sin(a) * .32); f.scale.set(.7, 1.35, .7); } p.position.set(x, 0, z); p.scale.setScalar(s); scene.add(p); }
}

export function createOffice(host, { onPick }) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-hidden', 'true'); host.append(renderer.domElement);
  const scene = new T.Scene(); scene.add(new T.HemisphereLight('#ffffff', '#b9a7c9', 2.1));
  const sun = new T.DirectionalLight('#fff0d6', 2.1); sun.position.set(7, 17, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .04; Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 14, bottom: -14, near: 1, far: 45 }); scene.add(sun);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 90); let turn = 0, W = 0, H = 0;
  room(scene);
  const people = new Map(), labels = new Map(); let busy = {}, picked = null, hover = null, extra = 0;
  const still = matchMedia('(prefers-reduced-motion:reduce)');

  function seat(id) {
    const at = SEATS[id] || [-6.6 + extra++ * 3, 8.3]; const g = person(id, id === 'assistant'); g.position.set(at[0], 0, at[1]); scene.add(g); people.set(id, g);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; const n = document.createElement('span'), s = document.createElement('small'); n.textContent = lookOf(id).name; b.append(n, s);
    b.onclick = () => onPick(id); b.onmouseenter = b.onfocus = () => { hover = id; }; b.onmouseleave = b.onblur = () => { hover = null; }; host.append(b); labels.set(id, b);
  }
  function size() {
    W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; renderer.setSize(W, H);
    const h = Math.max(18.3, 24.6 * H / W), w = h * W / H; Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix(); draw(performance.now());
  }
  const v = new T.Vector3();
  function draw(now) {
    const t = now / 1000, a = Math.PI / 4 + turn; cam.position.set(Math.sin(a) * 30, 23, Math.cos(a) * 30); cam.lookAt(0, 1.5, .3); cam.updateMatrixWorld();
    for (const [id, g] of people) {
      const { body, head, arms, eyes, screen } = g.parts, on = !!busy[id], k = still.matches ? 0 : 1, s = t + g.seed;
      body.scale.y = 1 + Math.sin(s * 1.8) * .008 * k; body.rotation.x = on ? .07 : -.04;
      head.rotation.y = on ? Math.sin(s * .8) * .08 * k : Math.sin(s * .45) * .38 * k + .12; head.rotation.x = on ? .16 : 0;
      arms.forEach((m, i) => { m.rotation.x = on ? Math.sin(s * 13 + i * 2.2) * .07 * k : 0; });
      const up = !!busy[id]?.wait; arms[1].rotation.y = up ? .7 : 0; arms[1].scale.setScalar(up ? 1.3 : 1); if (up) arms[1].rotation.x = -1.3 + Math.sin(s * 3) * .12 * k;
      const shut = k && s % 4.3 < .13; eyes.forEach(e => e.scale.y = shut ? .12 : 1);
      screen.emissive.set(on ? '#7fd0ff' : '#10152a');
      const lift = id === picked || id === hover ? .22 : 0; g.position.y += (lift - g.position.y) * (k ? .25 : 1);
      v.set(g.position.x, 3.05 + g.position.y, g.position.z - .9).project(cam); const l = labels.get(id);
      l.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`;
    }
    renderer.render(scene, cam);
  }
  let run = false, raf = 0, last = 0;
  const loop = now => { if (!run) return; raf = requestAnimationFrame(loop); if (now - last < 31 || document.hidden) return; last = now; draw(now); };
  const ray = new T.Raycaster(), pt = new T.Vector2();
  const hit = e => { const r = renderer.domElement.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); let o = ray.intersectObjects([...people.values()], true)[0]?.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id || null; };
  let drag = null; const cv = renderer.domElement;
  cv.onpointerdown = e => { drag = { x: e.clientX, turn, moved: false }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; if (drag.moved) turn = Math.max(-.6, Math.min(.6, drag.turn - dx / 400)); } else { hover = hit(e); cv.style.cursor = hover ? 'pointer' : 'grab'; } };
  cv.onpointerup = e => { if (drag && !drag.moved) { const id = hit(e); onPick(id); } drag = null; }; cv.onpointercancel = () => { drag = null; }; cv.onpointerleave = () => { if (!drag) hover = null; };
  new ResizeObserver(size).observe(host);
  return {
    update(ids, state, sel) {
      busy = state; picked = sel; for (const id of ids) if (!people.has(id)) { seat(id); renderer.shadowMap.needsUpdate = true; }
      for (const [id, g] of people) if (!ids.includes(id)) { scene.remove(g); people.delete(id); labels.get(id).remove(); labels.delete(id); renderer.shadowMap.needsUpdate = true; }
      for (const [id, l] of labels) { const b = busy[id]; l.classList.toggle('on', !!b); l.classList.toggle('wait', !!b?.wait); l.classList.toggle('sel', id === sel); l.setAttribute('aria-pressed', id === sel); l.lastChild.textContent = b ? (b.wait ? tr('بستنى موافقتك') : tr('شغال')) : ''; }
    },
    start() { if (run) return; run = true; size(); raf = requestAnimationFrame(loop); }, stop() { run = false; cancelAnimationFrame(raf); },
  };
}
