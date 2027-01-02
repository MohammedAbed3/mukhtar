---
project: Mukhtar
slug: mukhtar
colors: "#1b2150 #c81e45 #f2b84b #e6eaf6 #181c38"
fonts: "Cairo, Cairo"
radius: "12px / 18px"
ui_languages: "ar, en"
video_arabic: ps
checked: 2027-01-02
---
# المختار / Mukhtar: visual identity
**What:** a local page that runs a team of Claude Code agents for one owner: chats, projects, finished work, dates, approvals.
**For:** one person with many projects.
**Language:** Arabic (Levantine, plain) first, right to left; English second, left to right.

## Colours
Source: `app/public/style.css` `:root`, light only.
| Role | Hex | Where |
|---|---|---|
| Cloth | `#1b2150`, lighter `#2c3577` | page frame and side menu; its hover |
| Thread red | `#c81e45` | embroidery, the playing mark, small strong marks |
| Gold | `#f2b84b` | focus ring, highlights |
| Ground / card / soft | `#e6eaf6` / `#ffffff` / `#f3f5fc` | content, cards, hover |
| Ink / dim | `#181c38` / `#59607f` | text, secondary text |
| Line / input edge | `#d6dcee` / `#8791ba` | |
| OK | `#14705c` | approved, done |

Ratio: indigo cloth frames, pale ground and white dominate, red and gold are small like thread.

## Typography
Cairo for everything (Tahoma as fallback). Body 400 16px / 1.75; headings 700 / 1.45; side title 22px; small headings 600 14px.

## Shape
Buttons 12px radius, 1px line, at least 42px high. Shadow `0 1px 2px #1b215014, 0 8px 24px #1b215012`. Faces are squircles (32%). Other radii: read `style.css`.

## Layout
Side menu 288px on the start side, content beside it. The embroidery band runs down the outer edge of the side menu.

## Components
Switch: 38x22px pill, 16px knob, white 25% off, gold with a cloth knob on, .15s ease-out.

## Logo, motif, images
- Motif: a Palestinian cross-stitch (tatreez) band, `app/public/band.svg`.
- Logo file: not defined. The team are drawn faces (`app/public/look.js`) and 3D figures in an office (`app/public/office.js`).

## Motion
Hover and press .15s ease-out. Reduced motion is respected.

## Voice
Short, plain, friendly; says what happened and what is asked. No technical words where a daily word exists.

## Real screens
Today, Work, Projects, Team (3D office), Usage, a chat. Pictures in `docs/`. Film only with sample projects, never the owner's.

## Never
Real project names, customer data or paths in a picture; "nothing is published without you" (it asks, it is not a sandbox); dark neon AI looks.
