# Motivated camera and animation principles for interface films

Component and zoom numbers: `cursor-camera`. Easing values: `better-motion`. Here: the reasons.

## Camera
First question: why does it move? [MP]

| Move | Honest reason | Wrong use |
|---|---|---|
| Push in | importance grows; a decision | on every screen, by habit |
| Pull back | consequence, scale, the answer | to fill time |
| Follow | the subject travels | nothing is travelling |
| Pan, slide | the next thing is there | decoration between two unrelated screens |
| Rack focus | two things in one frame, attention passes | fake depth on flat cards |
| Static | read, compare, feel | fear that it is "boring" |

- Start after the reason appears: the eye or the cursor goes first, the camera follows 2 to 5 frames later [working]. A camera that arrives first spoils the surprise.
- A move ends on a better composition than it began with. Design the last frame first.
- Never start a camera move, a headline and a cursor within the same half second.
- Constant slow drift on everything is the unmotivated move of our time. Allowed on one long hold, tiny.

## Animation principles, translated

| Principle | Source idea | On an interface |
|---|---|---|
| Gather, then open | bodies contract before they spring, like a jump [Lutz] | button presses in before the panel opens; card dips before it flies |
| Uneven spacing | equal distances look mechanical [Lutz] | ease; never linear travel. Fast middle, careful arrival |
| Few steps fast, many steps slow | more in-between positions = slower, smoother [Lutz] | small thing 0.15-0.25 s, big thing 0.4-0.7 s [working] |
| Not all joints together | a limb moved as one rigid piece looks like an automaton [Lutz] | container first, content 2 to 4 frames later; shadow and label trail |
| A hint before landing | Lutz lets the flying hat hesitate and spin once more before it settles | one small settle on the **hero** object only. If all things bounce, none is alive |
| Movement needs a mark | a plain straight line or a perfect wheel seems still; add a spot, a kink [Lutz] | smooth gradient scrolling shows nothing: give it a row, a label, a notch |
| Stillness makes motion | a still foreground strengthens the movement behind it [Lutz] | keep the phone frame still while the content moves, or the reverse |
| Near faster than far | near strip moves about twice the far one [Lutz] | 2 or 3 depth layers, speeds 1 : 0.5 : 0.25; text never in the fastest |
| Loops show | a fixed cycle is monotonous; break the order now and then [Lutz] | no particle or glow loop that repeats visibly |
| Spend work where it is seen | slight the in-betweens, draw the keys [Lutz] | polish the frames that are held; passing frames may be rough |
| Signs in moderation | explosions, stars, lines: right time only [Lutz] | confetti, sparkles, ticks: once, and only if earned |
| Arcs | | cursor and thrown objects travel in slight curves [general knowledge] |
| Squash and stretch | | 2 to 6% on soft brands, 0 on serious ones [general knowledge; numbers working] |
| Exaggeration | overdone expression kills feeling, and jumping between peaks tires [Mün] | one peak per video |

Same temperature everywhere: one family of easing per video, taken from the card. A law product has weight and no overshoot; a tool for makers may snap.

## Order inside a scene
1. Focal object arrives or is already there. 2. Rest 0.3 s. 3. Action. 4. Consequence, visible, slower than the action. 5. Rest. 6. Leave, or carry into the next.
Scenes look cheap when step 4 is missing and steps 2 and 5 are zero.

Word animation: a word may move while it arrives, then it is still. Letters are not joined in Arabic if they are animated one by one: animate whole words, or reveal with a mask from the right.
