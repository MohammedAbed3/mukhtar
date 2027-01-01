---
name: sound-design
description: Choosing and mixing sound for a video so it does not sound like every AI video - advertising effects (whoosh, pop, riser, hit, ding, logo sting), music only when chosen, silence, and a different sound world per project. Use for every video that has sound, before mixing.
---

# Sound design

The library is local: `library\sounds`, all CC0 (free for ads, no credit needed). Tool: `python tools/sounds.py` (run it without arguments for help).
First run: `python tools/sfxkit.py`, then `python tools/sounds.py index`. Needs Python with numpy, and ffmpeg. The same whoosh, boom, tick and beat every time is the sound people recognise as AI.

You cannot hear. You choose by measurements (length, attack, brightness, tail), by the name of what was recorded, and by rules. So always tell the owner which sounds are at which second and ask him to listen once.

## 0. House taste (defaults for ads, change them to yours)

Tested by ear on real ads: raw recordings sounded like a weak microphone, airy whooshes on every transition were tiring, clean advertising sounds worked.
- **Use SFX Kit by Wyzowl** (320 sounds made for ads and motion graphics, CC0). `find` lists it first, with what each sound is for and NOT for: obey both. Read only the rows you need; categories work as roles: `find pops`, `find whooshes`, `find swishes-and-zips`, `find shimmers`, `find logo-stings`, `find cinematic-hits`, `find risers-and-fallers`.
- Other packs only for something the kit does not have. Never the recorded keyboard, mouse, locks or slams.
- **Music is the owner's choice** ("الموسيقى" in the toolbar). Not chosen: **no music**. It can be the annoying part, so never add it on your own. "Soft" means gain about -12 and calm; "strong" means the cuts follow the beat.
- **No wind on transitions.** Airy whooshes tire the ear. For a change of scene or a slide use a round tonal sound: `pop-medium-bubble`, `tone-step-*`, `transform-grow` or `transform-morph` at gain -3, or nothing. Whooshes, swipes, reverse whooshes and hard zips only when the brief asks for a strong, cinematic video, one in the whole video, soft variant.
- Not annoying: soft or medium variants by default, hard ones for one moment; no sound twice in a row; no high bells repeated; nothing continuous under the whole video; let each tail end before the next loud sound.

| On screen | Kit sound | `t` is |
|---|---|---|
| word, card or icon appears | `pop-small-in`, `pop-medium-in` (not on every word) | the frame it appears |
| list, one by one | `tone-step-1` to `-5` in order | each item |
| something slides, camera pushes | `transform-grow`, `transform-morph` at gain -3 | the start of the move |
| change of scene | `pop-medium-bubble`, `tone-step-1` or `-3` | the new scene |
| quick flick, line drawn | `zip-in-soft` (tonal, little air) | the end |
| press in the product | `click-button-medium`, `click-tap-medium` | the press |
| build to the reveal | `riser-1s-soft`, `riser-2s-soft` | the reveal itself |
| reveal, good result | `shimmer-short-soft`, `notification-success-soft`, `tone-ding-mid` | the result |
| big title | `boom-hit-soft`, `cinematic-drum-big` | the landing |
| logo at the end | one sting, character from `BRAND.md`: warm, bright, bold, minimal, playful, tech, airy | the logo lands |

## 1. Sound idea first (one line)

What would this product sound like if it were a thing on a table? Write it as `why` in the sound file. Take tone, pace and banned things from `BRAND.md` ("Voice and sound").

| Product | World | Use | Avoid |
|---|---|---|---|
| Tool for work | small precise touches, one round landing | `click` and `appear` from the studio packs with a little `body`, music steady or driving 105 to 125 | orchestral rise, bells on everything |
| Office, documents | paper, stamp, wood, a quiet room | `paper`, `impact` dark and dry, `ambience` room, music calm or none | pops, cartoon sounds, big booms |
| Money | a tap, a coin once, a shop street | `click` warm, `object` coin once, one short success | cash register on every scene |
| Shop | the goods themselves: glass, lid, wood | `object` glass and wood, music warm | digital beeps |
| Game, sport | crowd, ball, card flip | `impact`, `paper` card, `stinger` | soft piano |

A project keeps 2 or 3 sounds as its signature in every video (the tool shows `[used by this project]`). Everything else changes.

## 2. Spot the video

List the moments, then give a sound only to those that need one. Ask of each: what is the real cause of this sound in the picture?
- **Sound:** a click that changes something, an object landing, the one big change of scene, the result.
- **Silent:** words that only appear, small moves, most cuts. About one effect a second at most, often less.
- **A whoosh belongs to a real move or a change of scene, not to every cut.** Cut on the beat of the music, or let a sound from the next scene begin 0.1 to 0.3 s before the cut (J-cut).
- **A hole:** 0.2 to 0.5 s of real silence just before the most important word or result (`music.holes`). It is stronger than any boom.
- Long videos: a room or street under everything (`ambience`, gain about -16) so silence never sounds like an error.

## 3. Choose

```bash
S="python tools/sounds.py"
$S find click --feel dry,sharp,warm --max 0.3 --project MyShop
$S find object --words wood,metal --project MyShop
$S music --feel steady,warm --bpm 95-120 --project MyShop
$S beats <music id> --from 12 --len 20      # put cuts and words on these times
```
- Project name as in `PROJECTS.md`. Sounds other projects used lately are hidden. The order changes with every video: take what fits, not the first line.
- Clean before real. A recording with room noise sounds cheap, however true it is.
- One family per video: similar brightness and room. A bright glass click beside a dark wooden one sounds like two films.
- Weight follows size: small thing, short and bright; big card, darker and longer.
- Layer a big moment from 2 parts: a body (`impact`, dark, dry) and a detail (`object` or `paper`, bright, 8 dB quieter, `"layer": true`).
- Same action several times: 2 or 3 related sounds in turn. The mixer also changes pitch a little.
- Music: start inside the track (`from`), not at its intro. The change in the picture goes on a strong beat. End it with the last word, or cut it dead on the logo; do not fade for 3 seconds.
- No good match in the library: say so and leave it silent, or search for more (section 6). Never fill with a generic whoosh.

## 4. The sound file: `sound.<lang>.json`

```json
{"project": "MyShop", "video": "spring-sale", "why": "small precise touches, one round landing when the price drops",
 "length": 15, "style": "designed", "space": "dry", "voice": "public/voice.ar.wav",
 "music": {"id": "…", "from": 12.4, "in": 0, "out": 14.6, "gain": -6, "fade": 0.3, "holes": [[9.6, 9.95]]},
 "events": [
  {"t": 2.9, "id": "…", "gain": 0, "pan": 0.3},
  {"t": 9.95, "id": "…", "gain": 3, "body": 110, "body_len": 0.3}, {"t": 9.97, "id": "…", "gain": -6, "layer": true}]}
```
- `t`: the moment in the picture. Clicks start there; whooshes, risers and impacts put their loudest point there. `align: "start"` or `"hit"` changes it.
- Kit sounds are already level with each other: leave `gain` at 0, change by 2 or 3 at most, and use the soft or hard variant instead. They always land on their own sync point.
- `gain` of other sounds, in dB around an even level: clicks -4 to 0, big moment +2 to +4, background -14 to -18. `pan` follows the place on screen, -0.4 to 0.4. `rate` 0.85 to 1.15 makes it lower or higher. `space`: `dry`; `room` and `hall` only with style `raw`.
- No `voice` line when there is no voice. Times come from the word times of that language: every language has its own file.

```bash
$S mix sound.ar.json --out public/mix.ar.wav            # prints CHECK lines: fix each one or say why not
$S mix sound.ar.json --out public/mix.ar.wav --final    # only for the delivered version: remembers what was used
$S credits sound.ar.json                                # goes into the delivery README
```
Levels are done for you: about -15 LUFS with music or voice, peaks under -1.5 dB, music lower under speech. On phones, nothing below 120 Hz is heard: a big moment needs a part with middle tones too.

## 5. Signs of AI sound

| If you have | Do |
|---|---|
| whoosh on every cut | keep one, cut the others on the beat |
| riser then boom before the logo | a hole of silence, then one small real sound |
| the same tick for every list item | 3 relatives, or sound for the first and last only |
| sparkle or chime on every success | one soft shimmer or ding in the whole video |
| happy corporate ukulele or plucks from second 0 | music only if chosen; then a kit effect first, music enters |
| everything equally loud | one loudest moment, the rest at least 6 dB lower |
| effects exactly on every animation | leave half silent |

## 6. New sounds

`python tools/oga.py --find "wood" sfx`, then `oga.py library/sounds/raw/sfx <slug>` and `sounds.py index`. It takes only pages marked CC0 and nothing else. Best of all are the owner's own recordings (a shop, a workshop, the street): a phone recording put in `raw/sfx/own/` with a `source.json` (`page`: "own recording", `title`, `author`) is a sound nobody else has. Suggest it when a project deserves a signature.
No songs from the radio, no sounds taken from other videos or games, no "royalty free" without a page that proves it. CC0 music can still get a wrong automatic claim on YouTube: keep the credits list.

## Check before delivery

- [ ] `why` is written and the sounds really belong to it
- [ ] no CHECK line left unanswered
- [ ] at least one moment of silence, one loudest moment
- [ ] different from this project's last video except the signature
- [ ] every language has its own times
- [ ] the message lists second, sound, and "I cannot hear it, please listen once with a phone"
