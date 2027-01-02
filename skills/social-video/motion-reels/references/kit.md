# Kit (`src/kit.tsx`)

Times are absolute seconds. Positions are pixels on 1080x1920. Read the source of a piece before changing it.

| Piece | Use |
|---|---|
| `Scene a b c1 c2 tr out x y` | a scene from `a` to `b`; `c1` centre colour, `c2` edge colour; `tr` in: circle, zoom, up, whip, cut; `out="zoom"` leaves with a zoom; `x y` centre of the circle |
| `Line at end y size c g wt max` | one line, word by word, right to left; shrinks to fit `max`; `g` = gradient text |
| `Two at b end y a w size g` | small line `a` over giant word `w`; `b` = when the giant word comes |
| `Phone w x y ar rx ry rz k z from glow` | 3D phone; `k` 0→1 brings it in; `ar` = clip height / width |
| `Vid f at skip` | a clip from `public/` inside the phone |
| `Tap at x y box` | finger press; fractions of the screen; `box=[w,h]` frames the button |
| `In3 at end x y z rx ry rz` | puts any element in 3D space; parent needs `perspective` and `preserve-3d` (see `S1`) |
| `Step n at t` | step number and name on top |
| `Row at y q a ic` | a question/answer or feature row with an icon |
| `Tile size ry z src` | thick 3D app icon; `src` = logo in `public/` |
| `Typing text at dur y size` | a field typed letter by letter |
| `Code text y size at` | flipping boxes for a code; `at={i => time}` |
| `Check at y size` / `Confetti at x y n` | success |
| `Sound a` / `Rings a x y` | voice waves / rings from a button |
| `Halo`, `Dust`, `Beam`, `TopFade`, `Lens` | light and depth; `Lens hits={[...]}` goes last, over everything |

Helpers: `useT()` = current second; `ip(t, from, to, x, y, easing)` = value between two times; easings `out`, `back`, `whip`, `inn`, `io`, `lin`; `s('file')` = file in `public/`.
