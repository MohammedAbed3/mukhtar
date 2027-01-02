# Workflow, with commands

Run everything from the project folder. All times are seconds from the start of the video.

## Voice

**AI voice.** The user creates their own key at aistudio.google.com/apikey and sets it themselves, then opens a new terminal:
- Windows: `setx GEMINI_API_KEY "..."`
- Mac/Linux: add `export GEMINI_API_KEY="..."` to `~/.zshrc`

Google may charge for it; the user should check their plan.

1. Write `script.txt`. Separate paragraphs with an empty line: each becomes its own file, so one bad sentence doesn't redo everything. Two to four paragraphs is best. A very long paragraph drifts in tone.
2. `python tools/tts.py script.txt --takes 2`. Change the speaker with `--voice` (Puck = lively young man) and the dialect and mood with `--style "..."`. The default style is a Palestinian young man talking to a friend; **write a new style for another dialect or product**.
3. `python tools/hear.py voice/p1_a.wav voice/p1_b.wav ...` and choose the take whose words are right. Small spelling differences are whisper's; a missing or different word is the voice's.
4. If a word is mispronounced, add diacritics to that word only (شَدّة and the one vowel that matters), or write it as it sounds. English brand names: try Arabic letters.
5. `python tools/join.py voice/p1_a.wav@0.2 voice/p2_b.wav@9.4` → `public/voice.wav`. Leave 0.15 to 0.3 s between parts.
6. `python tools/hear.py public/voice.wav` and keep this list: **these are the times for the scenes.**

**The user's own voice.** Ask for a phone recording in a quiet room, close to the mouth, one take per paragraph. Same steps from 3. Don't clone anyone's voice.

**No voice** also works: the headlines carry the story, and `mix.py` makes music and effects only.

## Screen recordings

Ask for a recording in the phone's own recorder: notifications off, slow deliberate taps, one second of stillness after every screen. One long recording is fine.

1. Make a sheet to find the moments: `ffmpeg -i rec.mp4 -vf "fps=1,scale=200:-1,tile=10x6" -frames:v 1 rec.jpg`
2. `python tools/cut.py rec.mp4 menu 12.0-15.5 17-19 --speed 1.5` → `public/menu.mp4`. Several ranges are joined, which removes loading and hesitation.
   - `--top 0.053` removes the status bar (clock, battery). Look at the result and adjust for the phone.
   - `--speed` 1.3 to 2 for scrolling and typing, 1 for the moment that matters. `--blend 2` smooths fast scrolling.
3. The command prints width and height. Set `ar` of `<Phone>` to height / width, or the screen is stretched or cut.
4. `<Vid f="menu.mp4" at={6.2} />` inside `<Phone>`: `at` is when the clip starts playing.
5. For `<Tap x y>`, take a still of the clip and measure the button: x and y are fractions (0 to 1) of the screen.

## Scenes

One function per scene in `src/Reel.tsx`. Set `LEN` there and `length` in `cues.json` to the same number (voice end + about 1 s).
Start the scene 0.05 to 0.1 s **before** its word. Let `b` of one scene overlap the next scene's `a` by about 0.05 s so no black frame shows.

## Check loop

- `npx tsc` (must print nothing)
- `python tools/run.py stills --every 0.5` for the whole video; `--every 0.1 --from 6 --to 7` around a transition or tap
- Look for: text cut or touching the edge, text over text, headline over a busy screen, wrong Arabic word order, empty phone, tap ring off the button, a clip that froze or ended early, black frames, private data.

## Sound

`cues.json`: `big` = main transitions (whoosh + hit), `whoosh` = small moves, `tap` = finger presses, `tick` = typed letters or items appearing, `chime` = success or the offer, `quiet` = `[from, to]` ranges with no beat, `beat_from` = when the beat starts, `bpm` 95 to 115.
Then `python tools/mix.py`. Music ducks under the voice by itself. Don't put an effect on everything: about one per second is plenty.

## Render and verify

`python tools/run.py render`, then open `out/sheet.jpg`. Expect mean volume around -20 to -14 dB and max below 0. Length must match `LEN`.
To send by WhatsApp: `ffmpeg -i out/reel.mp4 -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 128k -movflags +faststart out/small.mp4`

## Cover and caption

Make the cover a still with its own layout (`run.py stills 1.2` is a start): one short line, one strong image, readable as a thumbnail, nothing important outside the middle 1080x1080. Offer a caption: first line repeats the promise, then the action.

## Common problems

| Problem | Cause |
|---|---|
| An Arabic + English name splits or flips | words are split on spaces: use a non-breaking space, `"My\u00a0App"` |
| Video inside the phone is stretched | `ar` doesn't match the clip |
| Clip shows its last frame too long | clip shorter than the scene: lower `--speed` or end the scene earlier |
| Render is killed or very slow | `--jobs 2`, close the browser, plug in the laptop |
| "no voice file" | `public/voice.wav` is missing, or `voice` in `cues.json` is wrong |
| Fonts look wrong | no internet during the render: fonts come from Google |
