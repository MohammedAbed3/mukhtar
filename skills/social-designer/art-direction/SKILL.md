---
name: art-direction
description: First step for every picture, before any layout. Decides which KIND of picture this project and this message need (3D scene, photograph, illustration, type only, real interface, document or object) and why, using visual references for the level and never as a thing to copy. Use for any ad, post, cover, story or key visual.
---
# Art direction: decide before you draw
An ad has one job: a person who is scrolling stops, understands the gain in two seconds, and wants it. A correct layout that nobody stops for has failed.

Read `LESSONS.md` beside this file first: each line is a mistake that was already made once.

## 1. Understand the project (not only its colours)
Read `BRAND.md` and open 2 or 3 real screens or pictures of the product. Write five short answers:
1. Who looks at this, and what do they want to feel: excited, safe, hungry, proud, relieved?
2. What is it in the real world? An app, a service, a place, a food, a profession? What objects does that world have?
3. How does the brand already show itself: 3D, photographs, drawings, flat, heritage, type? What does its site look like?
4. What is the one gain, shown as a **result** and not as a lack?
5. What does everyone else in this field post? (`../social-media-ad-design/references/industry-playbooks.md`, `../social-media-ad-design/knowledge-base/saturation-map.md`)

## 2. Choose the kind of picture
Score the kinds below for THIS project and THIS message. Pick one leading kind, at most one helper. **3D is a choice, never the default, and so is "without 3D".**

| Kind | Choose it when | Not when | Made with |
|---|---|---|---|
| **3D scene** | the brand lives in 3D or play; an app, a launch, something you cannot photograph; the object itself (phone, icon, parcel) is the hero | sober professions, human stories, a brand that is flat or heritage; 3D only to look modern | `key-visual` (Blender) |
| **Real interface, large** | the screen itself proves the gain and looks good when cropped | the screen is dense tables that nobody reads at phone size: crop one row or card | real capture, demo data; camera and light: `photographing-software` |
| **Object or document** | the trade has a strong object: a file, a stamp, a court date, a key, a cup | the object is the worn symbol of the field (scales, gavel, rocket, light bulb) | photo, Blender still life, or drawn |
| **Photograph** | people, food, places, clothes, trust | no real or licensed photo exists: do not fake people | owner's photos, or free licences with the source kept |
| **Illustration, pattern** | heritage, culture, children, warm or abstract subjects | generic flat people | SVG drawn for this job, the brand's own motif |
| **Type only** | the sentence or the number is stronger than any picture | the sentence is ordinary | `../social-media-ad-design/references/typography.md` |

Then the register (premium, loud, editorial, local, playful, technical...): `../social-media-ad-design/references/aesthetic-registers.md`.
Write the decision in `DIRECTION.md` beside the work, six lines: kind, register, why it suits this project, **which kind was rejected and why**, the references looked at, the headline.
Test: if the same decision would suit the previous project too, you chose by habit. Look again.

## 3. Feed the eye
Look at pictures at least 6 times before drawing: Read the image files themselves.
- `library/refs/inbox/`: what the owner likes. First, always. It sets the taste.
- `library/refs/boards/`, `apps/`, `posters/`: collected sheets.
- Fresh ones for this subject: `node tools/refs.mjs apps "<names of good apps in this field>" --country sa --n 4`, `posters "<artist or style>"`, `look <address>`, then `sheet <folder>`. Sites that close their door to programs (Dribbble, Behance, Pinterest) stay closed: say so and go on.
- Other projects of the owner (`PROJECTS.md`): see how each site speaks.

From each good one write **what makes it work** in a few words: size jump, crop, light, overlap, colour, space, wit. Take two or three such principles. **Never take its picture, its sentence or its full arrangement.** References give the level; the project gives the design. To learn a style exactly, measure it: `copy-post-style` (sizes, ground, type heights as numbers), then apply the numbers that fit, not the look whole. They need not match: an idea from a food poster may serve a law office.

## 4. The sentence first
Three to six words, a gain or a tension, in the product's allowed language. Write ten, throw nine away. Out: what the product is missing, a description of the picture, "ready"/"easy"/"smart" alone, anything that would fit a competitor. Then one support line at most.

## 5. Three ideas, then a draft
`../social-media-ad-design/references/creative-thinking.md` and `../social-media-ad-design/knowledge-base/creative-techniques.md` for the idea, `../social-media-ad-design/knowledge-base/layout-patterns.md` for the arrangement, `../social-media-ad-design/references/art-direction.md` for camera and light. Three small rough sketches that differ in idea; take one; then `brand-post` from its step 4 for size, build and export.

## 6. The level gate (do not skip)
Put the draft beside 4 references on one sheet at the same height (`node tools/refs.mjs sheet <folder>`) and Read it. Answer honestly:
1. Does mine look weaker or emptier than its neighbours? Where: size, light, depth, colour, type, detail?
2. At 200 px wide, does it stop me, and is the gain clear?
3. Is there one hero filling the frame, or small things with gaps between them?
4. Is anything a wireframe, an empty box, an icon in a circle, a plain card on a gradient?
5. Would the owner of this business pay to show it?
Any bad answer: change the picture itself, not the details. Redo up to three times; if it is still weaker, say so openly and show the best one with what is missing.

## Notes
The files under `../social-media-ad-design/` keep their own licence (MIT). Read them as advice: do not run its scripts, do not trust its numbers about "studied ads", and `BRAND.md` always wins. Missing: go on without them.
