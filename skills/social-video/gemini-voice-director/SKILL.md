---
name: gemini-voice-director
description: Cast, direct, cut and mix an Arabic (Palestinian) Gemini voice-over for ads, reels and explainers. Use whenever a video has a spoken voice - choosing the voice and tone, writing the spoken text, where to pause, when to cut or join lines, and how picture, music and effects follow the words.
---

# Gemini voice director

Built from real voice-over work and Google's speech docs as read on 2027-01-01. Items marked **[house]** are working defaults, not measured facts: change them when the ear says so.

## 0. Before any call

- The key is limited or paid. Generate only when the brief says voice generation is approved; otherwise deliver the script and the casting and stop.
- Never print, copy or write the key. Scripts read it from the environment or from a local `.env`.
- A 429 means the quota is used up. Stop and report it; do not loop.
- Cache every take. Redo only the line that is wrong, never the whole script.
- You cannot hear. Never say a voice "sounds good". Report what you measured and ask the owner to listen.

## 1. Model

| Model | Use |
|---|---|
| `gemini-3.8-flash-tts` | default for finals and tests |
| `gemini-3.8-flash-lite-tts` | cheaper drafts |
| `gemini-2.5-*-preview-tts` | older previews, the Pro one has no free tier. Google advises moving to 3.8 |

Output is 24 kHz mono 16-bit. At most 2 speakers in one request. The docs list Standard and Egyptian Arabic, **not Palestinian**: the dialect comes from the wording and the spelling, so test it each time. Check the live docs before relying on a price or a model name.

**Directing 3.8.** Google says long "audio profile" or "director's notes" blocks cause most voice drift. Use one short style phrase (documented as `speech_metadata.style`, for tone, pace and volume) and put pauses in the text with tags. An instruction inside the text may get read aloud: always check the first second of the take.

## 2. Casting: match the voice to the job

Descriptors are Google's. The "fits" column is a starting point **[house]**.

| Job | Try first | Alternative |
|---|---|---|
| Energetic app ad | Puck (upbeat) | Laomedeia (upbeat), Sadachbia (lively) |
| Warm story, friend talking | Achird (friendly) | Sulafat (warm), Zubenelgenubi (casual) |
| Trust: payments, law, services | Charon (informative) | Kore, Orus or Alnilam (firm) |
| Cinematic, heavy | Algenib (gravelly) | Gacrux (mature), Schedar (even) |
| Calm, premium | Algieba or Despina (smooth) | Vindemiatrix (gentle), Achernar (soft) |
| Explainer, tutorial | Iapetus or Erinome (clear) | Rasalgethi (informative), Sadaltager (knowledgeable) |

Keep one voice per brand unless the owner asks for a change.

**Casting test:** pick 3 voices, one same sentence (the hook), one take each. Put the files side by side for the owner with neutral names (A, B, C). The owner chooses; then record the rest. Do not generate a full script in several voices.

## 3. Tone: one feeling per section

Write a short style for each section, not one for the whole ad.

| Section | Style phrase | Pace |
|---|---|---|
| Hook / problem | `هادي وقريب، فيه قلق خفيف` | natural, room after it |
| Turn ("عشان هيك…") | `واثق، ابتسامة خفيفة` | short pause before it |
| Features | `حماسي ونظيف` | fast, short lines |
| Proof / trust | `ثابت ومطمئن` | natural |
| Call to action | `واضح ومباشر` | slightly slower, brand name clear |

Two tones are enough for 15 seconds, three for 30. Calm means low energy, **not slow**: slow reads stretch the words.

## 4. Writing for the mouth

- Spoken Palestinian, not fusha. One idea per line, 3 to 9 words. Plan about 2.3 to 2.8 words a second.
- Keep two versions of each line: **display** (subtitle, clean) and **spoken** (what the model reads).
- Add diacritics only where a word can be misread; full diacritics everywhere can push it to fusha. If a word keeps failing, spell it as it sounds.
- Write brand and English names the way they should be said: `إن إف سي`, `آي فون`. Keep a pronunciation list per project and reuse it.
- Write numbers, prices and links as words in the spoken version.

## 5. Pauses

| Mark | Use |
|---|---|
| `،` | small breath inside a thought |
| `…` | suspense, or the beat before a turn |
| `<short pause>` | between two ideas in one take |
| `<long pause>` | before the one most important line, once per video |
| `<breath>` `<sigh>` `<laugh>` | at most one per video, only if the scene needs it |

Square tags such as `[pause]` are not in the docs for this model. Target gaps after editing **[house]**: 0.10 to 0.20 s in a fast list, 0.25 to 0.40 s between sentences, 0.5 to 0.9 s before the reveal or the price, 0.3 s of silence before the call to action.

## 6. Cut or join?

**One call per line (cut)** when a scene must land on an exact word, tone changes between lines, a line has a hard name or number, or you expect to redo lines.

**One call per paragraph (join)** when it is a story or an explanation that must flow, lines are shorter than about 3 words (alone they sound like shouting), or one sentence answers the one before it.

**Mixed is the usual answer for an ad:** hook alone, problem as one take, each feature alone, proof as one take, call to action alone.

Editing the takes:
1. Cut only in silence, never inside a word. Find it with `silencedetect`, then confirm with word times.
2. Leave about 0.05 s before the first sound and 0.12 s after the last; Arabic endings are soft and get chopped easily.
3. Use 10 to 20 ms fades at each join so there is no click.
4. Match the loudness of all takes before joining. A new take that differs in level or speed sounds like another person: redo it.
5. If a line is slightly long, change speed by 0.95 to 1.08 at most. Beyond that, shorten the words.
6. Do not delete every breath or every pause. The voice then sounds mechanical.

## 7. Picture follows voice

1. Voice first, then word times (any Whisper tool with word timestamps), then scenes.
2. A scene or click lands on its word: start the picture 0.05 to 0.10 s before it.
3. **L-cut** (voice continues over the next picture) for explanations. **J-cut** (next voice starts before its picture) for momentum.
4. Cursor clicks sit in the gaps or on the verb ("اضغط"), never on the brand name.
5. Leave one moment with no speech where the product is simply seen working.

## 8. Mix

- Clean voice, then effects, then music. Music about 18 to 25 dB under the voice while someone speaks, rising in the gaps.
- No effect on a key word, the brand name or the price. Around one effect a second at most.
- Drop the music for a moment just before the reveal.
- Final loudness: about -14 LUFS with peaks at or under -1 dBTP; measure with `loudnorm` or `ebur128`.
- Generated sounds, CC0 or a written licence only. Record the source of every file.

## 9. Check before handing over

- [ ] Transcribe the final voice and compare word by word with the spoken script: nothing added, missing or swapped; instruction text not read aloud.
- [ ] Brand names and numbers checked separately.
- [ ] No cut inside a word, no gap over 1 s that was not planned.
- [ ] Subtitles use the display text and match the word times.
- [ ] Loudness and peak measured and reported.
- [ ] Told the owner: voice, model, number of calls used, and the exact seconds to listen to.

Whisper often misspells dialect. A small spelling difference is usually Whisper's; a different or missing word is usually the voice's.
