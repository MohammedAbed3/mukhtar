<div align="center">

# المختار · Mukhtar

*The mukhtar is the village head everyone turns to, and he gets it done.*

**A local desk for Claude Code: one assistant, a team of ten agents, and a page that asks you before anything important happens.**

Made in Palestine 🇵🇸 by [Mohammed Abed](https://github.com/MohammedAbed3)

[العربية](README.ar.md) · [Install](#install) · [How it works](#how-it-works) · [Safety](#safety) · [Privacy](#privacy)

[![20 seconds: a request goes to the team, they check each other, you approve](docs/demo.webp)](docs/demo.mp4)

</div>

You write what you want in plain words. The assistant, Mukhtar, does it, or gives it to the right member of the team: marketing, video, design, UX, legal, accounting, security, review. Finished work is checked by other agents before it reaches you. It all runs on your computer with your own Claude Code login, and needs no API key.

> The page is in English and in Arabic (right to left); change it any time in Settings. The team answers in any language you choose at setup.

## What you get

| | |
|---|---|
| **Today** | What was done since yesterday, what waits for you, your dates, and the one thing to start with. |
| **Chat** | Talk to the assistant, or to one member directly. Your chats stay after a restart. |
| **Projects** | All your projects on one page, with their Git activity and your decision: continue, postpone or stop. |
| **Work** | Every video, picture and text the team made. Approve it, or write what should change and it goes back to the same agent. |
| **3D office** | Who is working now, and on what. Click someone to talk to them. |
| **`@` and `#`** | `@` picks a team member, `#` picks a project. The project's folder, status and look travel with the message. |
| **Approvals** | Ordinary reading and writing runs by itself. Known commands that publish, send, pay or delete, and files with secrets, wait for you, and so does any command the desk does not know. The list cannot be complete. |
| **On your phone** | Optional. Approve or reject from Telegram, through your own bot. |
| **Usage** | What each project and agent used of your Claude plan, and how close you are to its limits. |
| **When you are away** | After 10 minutes the assistant may decide small things, such as a library install, and logs why. It never decides what the rules mark as publishing, sending, paying or deleting. |
| **Mukhtar decides** | A switch in the side menu: questions, installs and new commands go to the assistant at once instead of waiting for you. What the rules mark as publishing, sending, paying, deleting or secrets still waits for you. |
| **Review route** | A video passes legal, then the reviewer, then oversight. You choose full, quick or none. |
| **Video tools** | Platform, language, length, voice, music and effects as buttons. To pick a music track by name, put your files in `library/sounds/raw/music/` (or fetch CC0 packs: `python tools/oga.py library/sounds/raw/music <slug>`), then run `python tools/sounds.py index`. |
| **One look per project** | Each project keeps a `BRAND.md` with its colours, fonts and shape. Designers read it first, and the desk checks it against your style files every time you call the project. |

![The office: who is working now](docs/office.png)

| | |
|---|---|
| ![Today](docs/today.png) | ![Work](docs/work.png) |
| ![Projects](docs/projects.png) | ![Usage](docs/usage.png) |

## Install

**You need**
- [Node.js](https://nodejs.org) 20 or newer, and [Git](https://git-scm.com)
- [Claude Code](https://claude.com/claude-code), installed and logged in
- Windows 10 or 11. macOS and Linux may work but have not been tested yet.
- Only for video and sound: Python 3 with `numpy`, and [ffmpeg](https://ffmpeg.org). For exporting pictures: `Pillow` and Chrome or Edge.

```bash
git clone https://github.com/MohammedAbed3/mukhtar.git
cd mukhtar
npm run setup
npm start
```

Open **http://localhost:4747**. Setup asks for your name, the language to answer in, the language of the page, and your projects.

**Optional extras**

```bash
npm run skills                  # the one skill whose licence does not allow a copy here (Remotion)
python tools/sfxkit.py          # 320 free advertising sounds (CC0, about 70 MB)
python tools/sounds.py index    # measure them, so the video agent can choose
```

**Or let Claude Code install it.** Paste this into Claude Code:

> Clone https://github.com/MohammedAbed3/mukhtar, read its README, ask me for my name, language and projects, run the setup with them, then start it.

**Start with Windows:** press `Win + R`, type `shell:startup`, and put a shortcut to `app/start.vbs` in that folder.

**Approve from your phone.** Open Settings in the page. Make a bot with [@BotFather](https://t.me/BotFather) in Telegram, paste its token, then send the bot the number the page shows. Only that one private chat can answer. The computer has to be on.

## First things to try

- "Where are we on all my projects?"
- "`@Marketing` write a launch plan for `#MyShop`"
- "`@Video` make a 15-second ad for `#MyShop`", then set the size and language from the buttons
- "`@Security` check `#MyShop` before I publish it"

## The team

| Agent | Does | Changes files |
|---|---|---|
| `marketing` | Positioning, plans, copy, SEO | yes |
| `social-video` | Ads, reels, cursor and camera, sound | yes |
| `social-designer` | Posts, covers, carousels | yes |
| `ux-designer` | Websites and app screens | yes |
| `legal` | Policies, claims, licences | yes |
| `accounting` | Costs, pricing, sheets | yes |
| `security` | Weak points, dependencies | no |
| `reviewer` | Is the result good and correct? | no |
| `oversight` | Did everyone follow the request and the rules? | no |
| `hr` | Proposes new agents or changes | no |

The legal and accounting agents help you prepare. They do not replace a lawyer or an accountant.

## How it works

```
browser (localhost:4747) -> app/server.mjs -> Claude Agent SDK -> your Claude Code login
                                  |
                                  +-- policy.mjs    what passes, what asks you
                                  +-- manager.mjs   small decisions while you are away
                                  +-- route.mjs     checks before work is finished
                                  +-- phone.mjs     approvals on your phone, if you connect one
```

| File | What it is |
|---|---|
| `desk.config.json` | Your name, languages and port |
| `PROJECTS.md`, `DECISIONS.md`, `TASKS.md` | Your projects, decisions and dates. The page reads these tables, so keep their shape. |
| `.claude/agents/` | One file per team member |
| `skills/` | What each member knows, by role. `skills/coding/` holds skills for programming: copy the ones you want to `~/.claude/skills/`. |
| `library/` | The books and references behind the skills, each with its licence in `SOURCES.md`. |
| `ROUTES.md` | Who checks what |
| `brands/README.md` | How to write a `BRAND.md` |
| `work/` | Finished work: `work/<project>/<role>/` |

**Make it yours**
- **Change a member:** edit its file in `.claude/agents/`.
- **Add one:** create a new file there and a row in `TEAM.md`. It appears in the office.
- **Change the checks:** edit `ROUTES.md` and the table at the top of `app/route.mjs`.
- **Change what asks you:** edit `app/policy.mjs`, then run `npm test`. Two switches in `desk.config.json` relax it, both off: `"trustSkills": true` runs scripts inside `skills/` without reading them first, and `"unknownToAssistant": true` lets the assistant decide unknown commands while you are away.

## Safety

- The server listens on `127.0.0.1` only and refuses requests from other websites.
- The approval rules are a list of checks, **not a sandbox**. The agents run with your user account. Keep backups, and read an approval card before you accept it. The rules stop an agent from calling this page's own address or reading the phone token in the usual ways; a program written to get around them still could.
- On the phone, requests about secrets or the desk's own settings cannot be approved, and neither can a request too long to show in full. Publishing, sending, paying and deleting need a second tap.
- A file is copied to `app/data/backup/` before the page's agents change it with the edit tools.
- Skills are text that agents follow. Every folder with a `SOURCE.txt` was written by other people and keeps its own `LICENSE`: read a skill before you rely on it.
- Found a security problem? Please use **Security > Report a vulnerability** on GitHub, not a public issue.

## Privacy

- Nothing is sent to the author. There is no analytics or tracking.
- Your messages, and the files the agents read, go to Anthropic through your own Claude Code, as in any Claude Code session. Agents may also search or open web pages.
- If you connect a phone, the text of each request and a daily summary pass through Telegram. Your bot token is kept encrypted in `.mukhtar` in your home folder, with its key beside it: this hides it from searches, not from a program that looks for it.
- The usage page reads the records Claude Code keeps on your computer. It takes numbers only and sends nothing.
- Your name, projects, decisions, tasks, chats, logs and work are in `.gitignore`. `npm test` also looks for keys, e-mail addresses, personal folders and your project names in the files Git would publish. Run it before you push a fork.

## Usage and cost

It uses your Claude plan's limits. Full review starts two to four more agents per finished piece, so it uses more: choose quick or none for small work. Gemini voices need your own Google key. Remotion, used for video, is free for individuals and small companies but has [its own licence](https://www.remotion.dev/license).

## Problems

| You see | Do |
|---|---|
| The page does not open | Look in `app/data/server.log`. Is another program on port 4747? Change `port` in `desk.config.json`. |
| A login error in the chat | Run `claude` in a terminal, log in, then try again |
| `npm run skills` stops at the GitHub limit | Wait an hour and run it again. It continues where it stopped. |
| `ffmpeg` not found | Install it, or put `ffmpeg` and `ffprobe` in `tools/ffmpeg/` |

## Contributing

Issues and pull requests are welcome, above all tests on macOS and Linux, and more page languages (`app/public/en.js` is the English one). Run `npm test` first.

## Credits and licence

Designed and built by **Mohammed Abed**, with Claude Code. **Made in Palestine** 🇵🇸

[MIT](LICENSE): use it, change it and share it, and keep the copyright line. Other people's work keeps its own licence: see [THIRD_PARTY.md](THIRD_PARTY.md).

This is an independent project. It is not made or endorsed by Anthropic. Claude and Claude Code are Anthropic's trademarks.
