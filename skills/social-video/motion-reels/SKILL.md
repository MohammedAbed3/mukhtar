---
name: motion-reels
description: Make polished vertical motion-graphics videos (reels, app walkthroughs, ads, "how to" explainers) with code, using Remotion. Arabic RTL first - big kinetic headlines, real app screens inside a 3D phone, taps, voice-over in dialect, generated sound effects, everything synced to the words. Use when the user asks for a reel, video, motion graphics, app demo, promo or explainer, or says "اعمل فيديو", "ريل", "موشن", "فيديو شرح للتطبيق", "إعلان". Not for editing a filmed vlog or for generating footage with AI video models.
---

# Motion reels

You build the video as React code (Remotion), look at still frames until they are right, then render an MP4.
The `starter/` folder is a tested project: a kit of ready pieces, a working 15-second example, and tools for voice, sound, clips and checking.

Talk to the user in their language. They are usually not a programmer: never make them read code.

## 0. Set up (once per video)

1. Copy `starter/` from this skill folder to a new project folder in the user's workspace. Never build inside the skill folder. Rename `gitignore.txt` to `.gitignore`.
2. In the project run `npm install`, then `pip install -r requirements.txt`, then `python tools/run.py doctor`.
3. If something is missing, tell the user what it is and, with their OK, install it:
   - **Node.js 20+**: Windows `winget install OpenJS.NodeJS.LTS`, Mac `brew install node`
   - **ffmpeg** (includes ffprobe): Windows `winget install Gyan.FFmpeg`, Mac `brew install ffmpeg`
   - **Python 3.10+**: Windows `winget install Python.Python.3.12`, Mac `brew install python`
   - A new terminal is usually needed after installing. On Mac/Linux use `python3`.
4. First render downloads a headless browser, and the first `hear.py` downloads a speech model. Both need internet, once.

| Library | What it does here |
|---|---|
| `remotion`, `@remotion/cli` 4.0.512 | turns React into video frames and renders the MP4 |
| `src/fonts.ts` + `public/fonts/` | local fonts: Alexandria and IBM Plex Sans Arabic by default. For the project's own fonts see `tools\fonts.py` |
| `react`, `react-dom` 19, `typescript` 5.9 | the scenes, and a type check before rendering |
| `numpy`, `pillow` | generated sound effects and beat; contact sheets |
| `faster-whisper` | the time of every spoken word, runs locally and free |
| `ffmpeg` | cutting screen recordings, joining voice, checking the result |

Keep all `remotion` packages on the same version. Remotion is free for individuals and small companies; larger companies need a licence (remotion.dev/license). Tell the user if it may apply.

## 1. Agree on the idea before any code

Ask only what you can't work out: who watches it, the one thing they should do after it, where it is posted, length, and what material exists (screen recordings, logo, brand colours). Then write the **script** and show it. Wait for the OK; changing words later means redoing voice and timing.

- Use only facts the user gave you. No invented numbers, reviews or results.
- First sentence = the viewer's own problem or a surprising claim. Not "welcome" and not the brand name.
- One idea per sentence, short spoken words, the user's dialect. About 2.3 to 2.8 words a second.
- One call to action at the end.

## 2. Order of work

Follow `references/workflow.md`; it has the exact commands. In short:

1. Script approved
2. Voice (Gemini voice, or the user's own recording) → `tools/hear.py` gives the time of each word
3. Cut screen recordings into short clips → `tools/cut.py`
4. Write scenes in `src/Reel.tsx`; each scene starts on its word
5. `npx tsc`, then `python tools/run.py stills --every 0.5` and **open `out/stills.jpg` and look at it**
6. Fix and repeat step 5 until nothing is wrong
7. Sound: follow the skill `sound-design` (`sound.<lang>.json`, real recorded sounds). `cues.json` and `mix.py` are only for a quick draft
8. `python tools/run.py render`, look at `out/sheet.jpg`, check length and volume
9. Show the user, take all notes at once, fix, render again

Before designing scenes read `references/style.md`: it is what makes the result look designed instead of templated. `references/kit.md` lists every ready piece.

## 3. Rules that are not optional

- **Look before you deliver.** Never say a video is ready from code alone. Open the sheets, and zoom in on frames with small text. You can't hear the audio: run `hear.py` on the final voice to check the words, and say that the user should listen once.
- **Privacy.** Screen recordings show e-mails, names, phone numbers, notifications. Check every clip frame by frame around sign-in screens; cut or cover them. Ask before showing anyone's name or face.
- **Real faces stay as they are.** Don't alter a real person's face, and use someone's photo only when the user says that person agreed.
- **Real screens.** Show the real app from a recording. Don't fake a feature that doesn't exist.
- **Sound** comes from the CC0 library of `sound-design`. Don't add songs unless the user has the rights.
- **Keys.** The Gemini key is read from the `GEMINI_API_KEY` environment variable only. Never write it in a file, never print it, don't ask for it in chat.
- **Don't publish** or send the video anywhere unless the user asks for that exact step.
- Rendering is heavy: one render at a time, laptop plugged in, `--jobs 2` or `3` on a weak machine.
