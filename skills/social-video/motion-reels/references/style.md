# Style: what makes it look designed

**Hook.** Frame 0 is already a full picture: words visible, something moving. No logo intro, no fade from black. Give the elements a negative start time (`at={-0.4}`) so they are in place on the first frame.

**Words.** Two to three huge words per beat, never the whole sentence; the voice carries the rest. Use `Two`: a small quiet line above, one giant word below. Weight 800 for the giant word, 500 for the small one. One highlighted word per scene.

**One idea per scene**, 2 to 5 seconds. When the idea changes, the background colour changes too. Plan colour as a story: red or dark for the problem, the brand colour for the solution, green for the result, brand again for the call to action. Never the same colour twice in a row.

**Transitions have meaning.** `cut` for a shock, `circle` opening from the thing just tapped, `zoom` for going inside, `whip` for speed, `up` for a list. Vary them; don't use one everywhere.

**Depth.** Something in front, something behind: `In3` cards at different `z`, `Dust`, `Beam`, and `Lens` on top of everything (vignette, grain, light flash on the big cuts). The phone slowly turns (`ry` from -26 to 8) while the clip plays; it is never frozen.

**The screen is the hero.** Phone 680 to 760 px wide. Zoom in on the button that matters rather than showing a whole unreadable screen. `TopFade` behind a headline that sits over the phone. Show the tap: box, finger, ring, then the result immediately.

**Motion.** Fast in, soft landing (`out`, `back`), 0.4 to 0.6 s. Exits are shorter than entrances. Stagger items by 0.05 to 0.1 s. Nothing linear except typing.

**Rhythm.** Cut on the word, not after it. One quiet moment before the most important point makes it land.

**Layout (1080x1920).** Keep text between y 200 and y 1500 and x 80 to 1000: Instagram and TikTok cover the bottom and the right side with buttons. Smallest text 40 px.

**Avoid:** purple gradients with glass cards, emoji as icons, a text paragraph on screen, every element bouncing, stock-looking robots, fake statistics, pity as a selling point.

**Make it theirs.** Change the colours at the top of `kit.tsx`, use the user's logo and real screens, and build one visual idea that belongs only to this subject (a receipt that prints, a notebook that opens, a map that draws itself). The kit is the base, not the design. Write new components when the idea needs them.
