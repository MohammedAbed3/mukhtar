---
name: multi-version
description: One video in several languages, shapes and platforms (YouTube, Instagram, TikTok) from the same scenes. Use whenever the brief names more than one language, size or platform, or a project may need other versions later.
---

# One video, many versions

Copy `Formats.tsx` and `fonts.ts` from this folder into `src/` of a Remotion project. In the code below `Two` and `Phone` stand for your own components; read `useZones()` inside them to fit the zone.

## Order

1. **Plan the matrix.** Shapes x languages. Platforms with the same shape share one file: TikTok, Reels and Shorts are one 9:16. Say the number of versions in the plan. More than 6: finish one language in all shapes, show the stills in your message, then go on.
2. **Master script** in the project's first language (see `ui_languages` and `video_arabic` in its identity file). One idea per line.
3. **Adapt, do not translate.** Each language gets a line a native would say for the same idea, for that audience: another hook, joke or example is fine, another claim is not. English is for people outside: explain what locals already know. Keep a table: scene | idea | ps/ar | en | ...
4. **Voice per language**, each cast and timed by itself (`gemini-voice-director`), only if the brief approves a voice. Never stretch one language to fit the other: every language has its own times and its own length.
5. **Scenes once.** Words in `COPY[lang]`, times in `at[lang]`, positions only from zones. No `1080`, `540` or `1920` in a scene.
6. **Stills of every version** at the same moments, then fix, then render one at a time.

## Code

```tsx
import {Zone, useZones, useLang, versions} from './Formats';
const {head, stage, all, split, shape} = useZones();   // split: words and screen side by side (16:9)
<Zone z={head}><Two y={head.h * 0.24} … /></Zone>      // coordinates start at the zone's corner; text fits its width
<Zone z={stage}><Phone w={stage.h * 0.45} … /></Zone>
export const all = versions({langs: ['ar','en'], shapes: ['9x16','16x9'], seconds: l => COPY[l].end, Video});
```

- `index.tsx`: `registerRoot(() => <>{all}</>)`. Ids are `ar-9x16`, `en-16x9` and so on. Language codes: `ps` Palestinian, `ar` fusha, `eg` Egyptian, `en`, `tr`, `fr`.
- Backgrounds fill the frame outside zones. Words and anything to read stay inside zones: the 9:16 zone is clear of the buttons and captions of TikTok, Reels and Shorts. The margins are our own estimate, so keep the key word well inside. `<Zone debug>` draws the edge.
- Sound per language: one voice file per language, then `sound.<lang>.json` mixed to `public/mix.<lang>.wav` (skill `sound-design`).
- Check and render: `npx remotion still src/index.tsx ar-9x16 out/a.png --frame=60`, then `npx remotion render src/index.tsx ar-9x16 out/ar-9x16.mp4`.

## Shapes are layouts, not crops

- **9:16:** words above, screen below. Fast. Hook in the first second.
- **16:9:** words on the side where reading starts (right in Arabic, left in English), screen large on the other. More of the interface fits, so zoom less. People watch longer: the same ad may hold shots a little longer.
- **4:5 and 1:1:** one thing at a time; shorter lines; drop decoration first.
- A phone in 16:9 stands beside the words, never tiny in the middle of an empty frame. Use two phones or a screen plus a detail.

## Languages

- Direction: Arabic reads right to left, others left to right. Mirror the layout and the cursor's path too, but never logos, numbers, charts or play buttons.
- Interface language = video language. Use screens that exist in that language (`ui_languages` in the identity file). If a language has no interface, do not fake one: show the real one with a short label in the viewer's language, or a screen with little text, and report it.
- Fonts from the identity file, and one that has the letters: Arabic font for Arabic, Latin for English, check İ ş ğ for Turkish and accents for French. Arabic: letter spacing 0, line height 1.2 or more, never upper case.
- Digits: 0-9 in all languages unless the identity file says otherwise. Product names are not translated.
- Language rules of the project beat the toolbar's default, but not what the owner wrote himself. If the toolbar asks for a dialect and the identity file forbids it, make the allowed one and say so at the top of your message.

## Deliver

Folder `work/<project>/social-video/<video>/out/`: `<lang>-<shape>.mp4`, `<lang>.srt` when subtitles were asked for (UTF-8, at most 2 lines, 1 to 6 seconds each), and `README.md` with a table: file | platform | language | length, plus a caption and first comment per language. Not published: the owner does that.

## Check every version, not one

For each language and shape: nothing cut or under the platform's buttons, longest line fits, mirrored side is right, no word left in another language, screen language matches, the click lands on its target, start and end frames work as a cover. Report which versions you looked at, and that you cannot hear the sound.
