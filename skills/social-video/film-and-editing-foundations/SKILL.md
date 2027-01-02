---
name: film-and-editing-foundations
description: Film language for short ads, reels and app videos - the one idea, tension and payoff by length, shot size and order, eye trace across cuts, rhythm, when not to cut, motivated camera, animation principles for interfaces, colour, silence, and a pass/fail judgement of a rough cut. Use on every video - before the storyboard, before building scenes, and before the final render - and whenever a video looks AI-made, templated, nervous or flat.
---

# Film and editing foundations

Decides **what to show, in what order, for how long, and why**. It contains no code and no hook formulas.

| Need | Use |
|---|---|
| Hook wording | `hook-writer` |
| Spoken script, AV script, shot list | `short-form-video-script`, `scripting-and-storyboarding` |
| Kit, commands, render, safe areas | `motion-reels` |
| Cursor and click component | `cursor-camera` |
| Languages, shapes | `multi-version` |
| Voice casting, pauses in speech | `gemini-voice-director` |
| Effects, music, mix | `sound-design` (this skill only says where silence belongs) |
| Exact easing values | `better-motion`, `emil-design-eng` |

The project's `BRAND.md` wins over every rule here. the owner's own words win over both.

**Source tags.** [MP] Sharman, *Moving Pictures*. [Reich] *Exploring Movie Construction*. [Mün] Münsterberg, *The Photoplay*, 1916. [Lutz] *Animated Cartoons*, 1920. [Hop] Hopkins, *My Life in Advertising*, 1927. [S&H] Smith & Henderson 2008, eye tracking, 7 viewers. [Gaze] Loschky 2015 and Hutson 2017. [working] = our own starting number or an inference, not a finding: change it when the stills say so. [general knowledge] = common craft, not read in a source. Files and licences: `library/social-video/SOURCES.md`.

## Procedure

### 1. One idea, before any scene
Fill five lines. If a line needs "and", the video has two ideas: make two videos.

```
Viewer:    who, in what moment
Wants:     the goal              Obstacle: what stands in the way
Turn:      the one visible event in the product that removes it
Proof:     what on screen shows it is true
Really about: one arguable sentence (not the feature)
```
- Story = someone wants something and something is in the way. In an ad the **viewer** is that person, the product is the tool, never the hero. [MP]
- Each shot must serve "Really about". A shot that is there because it looks good is cut. [MP]
- Sell the reward, in a definite fact. Superlatives are discounted; a checkable fact is believed or is a lie. No fact supplied: show the thing happening. [Hop]

Then choose the length and its structure in `references/story-and-time.md`.

### 2. Shots: size, order, one job each
Write a table: `time | job | size | focal point (x,y) | what moves | why it ends`.
- Default order: where we are, what is being done, the detail that matters, the result **in the same framing as the start**. Going back to the wide view resets the viewer. [MP, S&H]
- The close-up does the job of attention: everything else disappears. So a close-up of something unimportant is a lie, and the key moment without one is a waste. At most one or two per 15 s. [Mün; count working]
- Two neighbouring shots that differ only slightly look like a mistake. Change the size clearly, or do not cut. [MP, Reich]

Sizes for interfaces, eye trace, what to cut on, when not to cut: `references/cutting.md`.

### 3. Connect every pair of shots
For each cut answer: **what carries over?** Choose one: an action that continues, a shape, a position, a direction, a question answered, a sound. Nothing carries over: it is a new chapter, and a 15 s video has room for about two of those. [MP; count working]

### 4. Motion and camera
The camera moves only to follow, to reveal, or to shift emphasis. Write the reason beside each move; no reason, no move. [MP]
One main movement at a time; the rest is still or nearly still. Details and animation principles: `references/camera-and-motion.md`.

### 5. Light, colour, silence
One key colour contrast per shot, and it is on the focal point. One planned quiet moment before the payoff. `references/colour-light-silence.md`.

### 6. Take the template out
Run the table in `references/not-templated.md` on the storyboard, not after the render.

### 7. Judge the rough cut
Build the roughest version first: whole story, **fewest cuts that tell it**, no effects, no decoration. Fix order, then length, then cuts, then motion, then polish. [Reich] Never polish a scene that may be deleted.
Method, commands and order of fixes: `references/rough-cut.md`.

## If you see this, do that

| You see | Do |
|---|---|
| Nothing happens in the first second | Start inside the action: the cursor is already travelling, the thing is already breaking |
| Viewer must read a headline and watch a click together | Separate them: words land, hold, then the click; or the click is the only movement |
| After a cut the key thing is at the other end of the frame | Move it to where the eye was, or to the centre, or bridge with a movement |
| Every scene is the same length | Group them: short, short, long. The longest hold belongs to the proof |
| It feels slow | Delete a shot before speeding anything up |
| It feels nervous | Join two shots into one; drop one of the simultaneous movements |
| The tap leads straight to a green tick | Show what changed in the product instead |
| Transition is the best part of the scene | The scene has no content. Fix the scene, use a plain cut |
| The result flashes by | Hold it until it can be read aloud, plus 0.5 s [working] |
| Ending is a logo on a gradient | End on the result with the brand entering it |

## Gate: pass or fail

Answer from frames and measurements, not from memory of the code. **Any fail in A means not ready.** In B, three or more fails means recut. Write each answer with its second.

**A. Must pass**
1. Idea: someone who sees the sheet for 10 s can say the one idea in one sentence without "and".
2. Words off: with the headlines hidden, the pictures still show problem, turn and result. [Mün]
3. Frame 0 is a full picture, and something meaningful changes before 1.0 s. [working]
4. The turn is visible **inside the product**: a state before, an action, a state after.
5. The payoff answers the opening question, using the same object, word or screen.
6. Every label, arrow, highlight and cursor points at the right thing in every frame, also while moving.
7. All text can be read aloud once at normal speed before it leaves. [Lutz]
8. Only true features, names and numbers; the ending asks for something that is possible today (`BRAND.md`).

**B. Craft**
9. Every cut has a written "carries over". 
10. Eye trace: focal points before and after each cut are less than a third of the frame apart, or the new one is in the centre. [Gaze; distance working]
11. Nothing important changes in the first 0.3 s after a cut. [S&H; inference]
12. Not more than one main movement at any moment.
13. Each camera move has a reason: follow, reveal, shift.
14. Shot lengths differ, and the longest is the proof, not the end card.
15. No transition effect is used twice, except one that belongs to this brand.
16. The end card is at most 20% of the length, and no part of it is dead. [working]
17. There is one place that is quieter and stiller than what surrounds it, and it is before the payoff.
18. Swap test: replace logo and colours with a competitor's. If the video still fits, it fails.

Report: `A 8/8, B 9/10, fails: 14 at 9.9-15.0 s, fix: ...`. You cannot hear and cannot watch in real time: say so, and ask the owner to watch once at full speed with sound and once muted.
