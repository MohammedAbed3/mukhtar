---
name: key-visual
description: A small 3D photo studio in Blender for ads - a phone with a real screen, app icon tiles, floating cards, cut-out pictures, balls, steps, soft light and real shadows. Use only after art-direction chose a 3D scene.
---
# Key visual in 3D
Needs Blender 4.2 or newer (free, blender.org); find its path on this computer. Background only, one run at a time. Write a `scene.json`, take drafts until the arrangement is right, then one final.
```
<blender> -b -P skills/social-designer/key-visual/scripts/studio.py -- scene.json out.png --draft
```
Draft about 40 s. The final (no `--draft`) takes minutes: run it in the background.

**Units:** the phone is 7.2 wide and 15 high. With camera `[0,-46,0]`, lens 70, the 4:5 frame is about 19 wide and 24 high; x right, z up, y minus = nearer. `turn` is [lean, turn, roll] in degrees.
**things:** `phone` (screen, at, turn, scale, frame), `tile` (image, color, w, radius, depth), `card` (image, w), `cut` (PNG with clear ground, w), `ball` (color, r, metal, rough), `block` (box [w,h,d], color, radius).
**scene:** `size`, `background` {colors top to bottom, distance, flat} or none for a clear PNG; `light` {from left/right, power, soft, key, fill, rim, ambient}; `camera` {at, look, lens, blur, focus}. See `scripts/example.json` (put your own pictures beside it).

What made it good:
- One hero, 50 to 70% of the frame, cropped by an edge. Things overlap and cast shadows on each other; gaps between small objects look like clip art.
- The phone shows a full, real screen: build it in HTML at 390x820, capture at 3x. Never empty boxes.
- Lift one piece out of the screen (the icon, one card) and make it big in front.
- Turn by 10 to 25 degrees and no more than one strong tilt; text on a screen must stay readable.
- Promotional text is never rendered in 3D and never placed on a plate in the scene: lay it in HTML over the picture, with a fine finish (soft gradient, tinted shadow, one accent word, a pen line).
- Build a real object as it is really made: which part enters which, where, at what angle. Check a close draft. A gavel handle leaves the middle of the head at 90 degrees, not the striking face.
- Other objects (a file, a cup, a stamp): write a small Blender script of their own in the job folder and reuse the functions here. Do not force a phone into a project that has none.
