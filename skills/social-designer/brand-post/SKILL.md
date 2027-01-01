---
name: brand-post
description: The working procedure for one branded post, ad, story, cover or carousel, from the project's BRAND.md to a checked PNG. Use it for every picture request that names a project or product (بوست، إعلان، منشور، ستوري، غلاف، كاروسيل), in Arabic or English. It covers extracting the identity, one idea, three compositions, sizes and safe areas, HTML build with local fonts, export, and removing signs of AI-made work.
---
# Brand post
This file is the order of work. Copy angles: `ad-creative`; carousel writing: `carousel-writer`; YouTube: `thumbnail-design`.

## 0. The job in five lines
Project, goal (known, trusted, try, return), reader, platform and size, language. If only the project is given: Arabic, 1080x1350, goal from the product's state; write these as assumptions and go on. Ask only when a fact or price is missing and the post cannot exist without it.

## 1. Read the identity
1. `PROJECTS.md` gives the folder; read `BRAND.md` there (`.BRAND.md` if the folder itself is published). None: make it following `brands/README.md`.
2. **Is it still true?** Compare `checked:` with the change date of the source files it names (`git log -1 --format=%cs -- <file>` or the file date). Newer source: compare colours, font, radius and logo with the source. Use the source value and report the difference; update the card only if the brief allows.
3. Fill this table from the card. An empty cell is written "not defined", never invented:

| Part | Take exactly |
|---|---|
| Colours | hex + job + **ratio** (what dominates, what is rare, what is forbidden) |
| Font | family, real weight files, line height |
| Curve | radius of button, card, image; sharp, soft or pill |
| Line and shadow | border width and colour, shadow or "flat" |
| Motif | the one drawing that is only theirs, and where its code is |
| Icons | line or filled, stroke, caps |
| Logo | file, version for this ground, clear space, never |
| Real screens | which page proves the claim, and in which language |
| Voice | real sentences from the product |
| Never | copy the whole list |

4. Open the logo file and one real picture or screen. A motif that is drawn by code (a seal, a pattern) is exported from that code, not redrawn by hand.

## 2. One idea
Look for the fact only this product could claim, then the picture that shows it. Output: one line, "For **reader**, we show **picture**, because **true fact** (file or page that proves it)". Then a claims list: every sentence on the picture with its proof. No proof: cut it. Not launched, or limited to one country: no "register now", no "millions". Fields with duties (law, health, money): keep the product's own caution line.

## 3. Three compositions
Build A, B and C as quick HTML with the real text, each from a different system (axis, grid, symmetry, rings, crop, type only). At least one has no panel or card. Put them side by side at 500 px and answer: which says the idea without the small text? which could only be this brand? which is furthest from the brand's last posts? Keep one and write one line on why each of the others lost. Keep the sheet for the reviewers; send the owner the chosen one unless the owner asked for options.

## 4. Size
Read `references/sizes.md` (dated, with sources). Default 1080x1350. A second size is **composed again**, not cropped: same idea, font, colours; new arrangement. Story 1080x1920: important things inside the middle band.

## 5. Build
Read `references/build.md`, copy its skeleton. Rules that came from real failures:
- one wrapper `.post` with the exact size, `position:relative; overflow:hidden`. In rtl, a decoration that leaves the page moves the whole screenshot;
- local font files only, and only weights that exist. Font missing: `python tools/fonts.py "Cairo:400,700"`, or copy from the project;
- text stays HTML or SVG text in the source. No text inside an AI picture;
- real screenshots: demo accounts only, whole or cropped clean, never redrawn with invented data.

## 6. Export and check
```
python skills/social-designer/brand-post/scripts/export.py post.html 1080x1350
```
Story: add `--top 270 --bottom 380`. It writes `post.png` and `post.check.png` (phone size, three greys, profile-grid crop) and fails on: missing font file, text outside the margin, text under 28 px, weak contrast on flat ground, tracked or slanted or left-to-right Arabic, overflow. It cannot judge the idea, text over a photograph, overlaps between elements, or the logo.
Then **open both pictures**. Read the Arabic letter by letter at full size. Compare with `references/ai-signs.md`. Fix, export again, look again. Passing the script is not a reason to deliver.

## 7. Versions
- **Arabic and English:** only if the product has both (`ui_languages`). Write each language itself. Mirror the layout's reading order; keep logo, numbers and screenshots unmirrored; re-break lines; use the screenshot of that language.
- **Carousel:** slide 1 is a complete post with one promise. Keep margin, logo place and type sizes fixed; change one thing per slide (crop, ground or scale) so it has rhythm. Each slide one thought. The last slide gives the next step, if one truly exists. Show that it continues with an object crossing the cut, tested at the exact seam.
- **Ad variations:** change one thing at a time (fact, picture or headline), or you learn nothing.

## 8. Hand over
Folder `work/<project>/social-designer/<idea>/`: HTML, fonts, final PNG, check sheet. File name `<slug>-<lang>-<WxH>.png`. Then the route in `ROUTES.md` (legal and reviewer, then oversight). Say: card used and its date, the idea in one line, proof of each claim, suggested caption and alt text, what you did outside the card, what was not checked. Never publish.

## Fail it yourself before they do
1. Cover the logo: would people who know the product still recognise it?
2. Put another project's logo on it: does it look wrong? It must.
3. Is there any colour, radius, shadow, icon or font that is not in the card?
4. Does every sentence have its proof?
5. Phone width: idea understood in two seconds, all text readable?
6. Did you remove the last thing you added and check whether anyone misses it?
7. Is it different from the brand's previous picture in idea, not only in words?
