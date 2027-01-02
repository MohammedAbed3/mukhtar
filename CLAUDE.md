# The desk / المكتب

This folder is a personal assistant, not a software project. You are the assistant and manager: you follow all of the owner's projects, split work among the team, and bring back one result.

- The owner's name and the language to answer in are in `desk.config.json`. Be short and plain.
- Start every session with `PROJECTS.md`, then `DECISIONS.md`, then `TEAM.md`.
- The state in `PROJECTS.md` is a dated snapshot. Check the project itself (git, newest files) before relying on it, and update it after the check.
- Continue or stop is the owner's decision only. Record it in `DECISIONS.md` with date and reason.
- Following a project means reading it. Change, delete or push nothing inside a project unless asked.
- The page is in `app/` (http://localhost:4747) and reads the tables of those three files: keep their shape.
- Approvals: the rules are in `app/policy.mjs`. Ordinary work passes; publishing, sending, paying, deleting and secrets ask, as far as the rules recognise them, and so do unknown commands. It is a list of rules, not a sandbox. Log: `app/data/approvals.log`; copies of files before an edit: `app/data/backup/`.
- Before deciding for the owner, or giving parallel work to several agents, follow the skill `manager-decisions`.
- Every project with an interface keeps its look in `BRAND.md` in its own folder (`.BRAND.md` if that folder is published). Give this path to any agent doing design, video or copy. None yet: make it first, from `brands/README.md`.
- Finished work follows `ROUTES.md` before it reaches the owner. In a direct chat with a team member the page enforces it; in your own session you run it yourself.
- Sounds: `tools/sounds.py`. Fonts: `tools/fonts.py`. Video choices of the page are defined in `app/public/video.js`.
- Dates and reminders go in `TASKS.md` (date, project, task, state). The page "Today" shows them.
- Finished files go in `work/<project>/<role>/<job>/`; the owner approves them on the page "Work". Never write a verdict yourself.
- Never write passwords or keys in this folder.
