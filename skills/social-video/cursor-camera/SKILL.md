---
name: cursor-camera
description: Product ads and demos where a mouse cursor or arrow travels across the real interface, clicks, and the camera follows and zooms onto each click. Use for website and dashboard promos, SaaS demos, "how it works" clips, or whenever the brief mentions a moving mouse, arrow, tracking or zoom.
---

# Cursor and camera

`CursorCam.tsx` is a Remotion component that works in any Remotion project (copy it to `src/`). It needs nothing beyond Remotion.

## Use

```tsx
import {CursorCam, useClick, type Stop} from './CursorCam';
const stops: Stop[] = [
  {at: 0, x: 1300, y: 860, zoom: 1},                          // where the cursor starts
  {at: 1.6, x: 420, y: 300, zoom: 2, click: true, say: 'اختار'}, // arrives and clicks at 1.6 s
  {at: 3.4, x: 1180, y: 640, zoom: 1.7, click: true},
  {at: 4.8, x: 720, y: 450, zoom: 1},                         // pull back to show the result
];
<CursorCam stops={stops} world={{w: 1440, h: 900}} font={A}>…the page…</CursorCam>
```

- `world` is the page size in its own pixels; `x`, `y` are in that space. `at` is the **arrival**, so put the spoken word's time there and the click lands on it.
- `useClick(stops, n)` goes 0 to 1 after click `n`: drive the interface with it (a menu opens, a card appears).
- `stage`, `top`, `radius` place it as a window inside a vertical frame, with a headline above. Without them it fills the frame.
- `color`: cursor colour. It must contrast with the buttons it lands on. `say` adds something new; never repeat the button's own text.
- `cam: [x, y]` looks at a point other than the cursor, e.g. the result that appears elsewhere.
- Use the same times in the sound file (skill `sound-design`).

## What goes inside

1. **Best:** real screens of the product. Screenshots at 2x or more (`<Img>`), one per state, swapped with `useClick`. Above zoom 2, capture at 3x or text goes soft.
2. A screen recording (`<OffthreadVideo>`) when something really moves, e.g. a chart or an editor. Record without the system cursor, or there will be two.
3. Rebuild only the part that must animate, copied faithfully from the real page. Never show a feature that does not exist.

Measure a button's centre from the real page (`getBoundingClientRect`) instead of guessing. Use demo data: no real names, e-mails or phone numbers. Log in only with an account the brief names.

## Directing

- One story, 3 to 5 stops, one click per idea. The cursor always has a reason to go where it goes.
- Zoom 1.5 to 2.2 on the thing clicked, then pull back for the result. Do not zoom at every stop: in, across, in, out.
- Hold 0.5 to 0.8 s after a click so the result is read before moving on.
- Vary direction (right, left, down) so the eye keeps working. In Arabic pages the natural reading path starts at the right.
- The cursor is never frozen for over 1.5 s unless something else is moving.
- For vertical video use `stage` of about 1000x1150, or zoom 2.5 and more: a whole desktop page is unreadable on a phone.
- Mix it: cursor scene, then a giant word, then the 3D phone. Cursor only for 30 seconds gets boring.

## Looks worth mixing in

- **One shape that never cuts:** a button grows into a card, the card into a page. Animate its width, height and radius, and cross-fade the content with a short blur.
- **Stretch:** the leading edge of a tab or toggle arrives before the trailing edge.
- **Scale reveal:** one item, then pull back to a wall of them.
- **Rolling number** for a figure the brief supplies. Never an invented figure.
- **Match cut:** a round button becomes the round logo.

## Check

Stills at each `at`, and at `at` -0.2 and +0.2: the tip of the arrow is on the button, the button is in frame, the label covers nothing important, text is sharp. Then a sheet every 0.25 s to read the path.
