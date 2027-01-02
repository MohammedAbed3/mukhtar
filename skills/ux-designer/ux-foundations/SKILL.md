---
name: ux-foundations
description: Work out what a screen or flow must do before deciding how it looks, and judge whether a redesign is really better. Use at the start of every design task (new screen, redesign, flow, form, navigation, onboarding step), and when someone says "redesign this", "improve the UX", "users get lost", "I don't like the design", or asks which of two designs is better. Covers the user's goal, task flow, information architecture, forms, states and errors, mobile, Arabic/RTL decisions, testing with few people, and before/after comparison.
---

# UX foundations

Thinking first, pixels last. This skill decides **what the screen does, in what order, with which words and states**. Other skills decide how it looks.

## Which skill does what (so they do not fight)

| Need | Use | Not for |
|---|---|---|
| Goal, flow, IA, states, before/after verdict | **this skill, always first** | colours, fonts, spacing |
| Brand limits | the project's `BRAND.md` (`.BRAND.md` if its folder is published) | |
| Visual direction, public page | `design-taste-frontend` | rules of the flow |
| Build or polish an app screen | `impeccable` | |
| Look up a palette, chart or component pattern | `ui-ux-pro-max` | a brand that already has a card |
| Remove the AI look | `unslop` | it keeps features and section order, so finish the flow first |
| One craft layer | `better-layout`, `-typography`, `-colors`, `-ui`, `-motion`, `-writing`, `-accessibility` | |
| Worst-case data | `break-ui` | |
| Final ranked review | `better-interface` | |
| Research templates | `design:user-research`, `design:research-synthesis` | |

Pick **one** visual lead per task, never two. Order of authority: the owner's request, `BRAND.md` and recorded decisions, this skill on flow, then the visual lead. If a visual skill wants to hide, move or rename something the flow needs, the flow wins; if this skill conflicts with `BRAND.md` on looks, `BRAND.md` wins.

Source codes used below: [HCI] Hornbæk et al. 2025, [TCUID] Lewis & Rieman, [SU] Shape Up, [KO] Ko, Design Methods, [GOV] GOV.UK, [US] USWDS, [W3C], [RWD] Resilient Web Design. `[general knowledge]` and `[team rule]` are not from a book. Full list: `library\ux-designer\SOURCES.md`.

## How much to do

| Task | Do |
|---|---|
| Wording, spacing, one control | Step 1 in one line, steps 5 and 8 on that control |
| One screen | All steps, one page of notes |
| Flow or whole area | All steps, then ask the owner to agree on step 4 before drawing |

## The procedure

### 1. Read how it really works
Read the code, not only the screen: route, controller, model, view, strings, tests. Write:
- **What the page changes** in the system (fields saved, money, messages, tasks ticked).
- **Who uses that result later.** Follow the value to the next pages.
- **What a click promises and what the code does.** A mismatch here is usually the most valuable finding and no restyling will fix it. [team rule]

### 2. Name the real goal
Write one need: **When** (trigger) **I need to** (verb) **so that** (result). [GOV]
- It must describe the problem, not a solution: "a reminder", not "an email". [GOV]
- Nobody wants to "generate" or "filter". Look under the click for the verb: choose, pay, prove, send. [RWD]
- A request for a feature is a clue. Ask **when** they wanted it and what they were doing then, not why or how it should look. [SU]
- Mark each statement `seen`, `told` or `assumed`. Opinions that do not come from users are assumptions. [GOV]
Details: `references/goal-and-research.md`.

### 3. Write one story that fails today
One specific person, real data, a complete job from where the input comes from to where the result goes. [TCUID] This story is the **baseline**. No failing story means no reason to redesign: say so.
"Redesign page X" is a grab-bag. Turn it into "rethink X because (this step) fails". [SU]

### 4. Set limits
- **Appetite:** how much time the problem is worth. Time fixed, scope moves. [SU]
- **Keep list:** what works, what people already know, recorded decisions.
- **No-gos:** what will not be done this time. [SU]

### 5. Draw the flow in words
Breadboard it: places, what can be done in each, where each action leads. No layout yet. [SU] Make **at least 3 different** flows, one of them "remove the step". [team rule]
```
Cart
  Pay now ------> Card details
  (error: card refused, amount kept) <---'
  ok ----------> Receipt: number, what happens next
```
For each flow count steps, decisions, waits, things to remember. Rules: `references/flows-and-structure.md`.

### 6. Fill the states before the layout
For every place: first time, empty, loading, partial, many, error, success, no permission or quota, offline or slow. Use `references/forms-and-states.md`.

### 7. Rank what is on the screen
One sentence: "Here a person decides ___ using ___." What the decision needs is visible without a click; what only some people need may be folded; the rest goes. [GOV] One main action per state.
Check: blur the screen or view it at 25%. The first thing seen must be the thing the sentence names. [general knowledge]
Then hand the layout to the visual lead.

### 8. Walk it, slowly
List the correct clicks first, then ask four questions at **every** one: [TCUID][HCI][KO]
1. Will they be trying to do this at this moment?
2. Will they see the control?
3. Will they know this control does it?
4. After it, will they see that it worked and what is next?
No believable "yes" is a defect. Best fix first: remove the step, then reorder, then relabel, then explain.
Repeat in Arabic RTL at 390 px, and with the keyboard: `references/mobile-rtl-access.md`.

### 9. Judge it against today
Fill the comparison in `references/judging-and-testing.md`. Your opinion does not count as proof.

### 10. Say what is proved
Walked on paper, seen in a browser, or tested with people: three different claims. Never write "users find it easier" without users.

## If you see this, do that

| You see | Do |
|---|---|
| The owner rejects the colours or "any design" | Stop restyling. Go to step 1 and bring a changed flow |
| Two big buttons of equal weight | Find which one the story needs; the other becomes secondary |
| The final action is hidden behind "details" or "more" | Show it; fold the explanation instead |
| One click does two things (check and save) | Split them, or say both in the label |
| A task is ticked but the result is not used anywhere | Tick only when the goal is reached |
| Long form | For each question: who uses the answer, and for what? No answer, no question [GOV] |
| A progress bar is needed to survive the form | First cut and reorder questions, then add it if still needed [GOV] |
| Tabs hide things people compare | One page with headings [GOV] |
| Result appears far from the click | Move it to the click, or move the person to it, and announce it |
| Long wait | Say the real time, what is happening, and what is safe to do meanwhile |
| "Invalid input" | Say what to enter, keep what was typed |
| Generic name in the menu ("General", "Tools") | Name it by what is inside [HCI] |
| Empty page on first visit | The one action that fills it, and what will appear |
| Argument about taste | Run both options through the story from step 3 [TCUID] |
| New idea looks nicer, same steps | It is a restyle. Call it that |

## What to hand over
To the owner, short, in Arabic:
1. المشكلة: قصة واحدة من الواقع.
2. شو بيتغيّر بطريقة الشغل (مش الألوان).
3. شو ضل زي ما هو، وشو قررنا ما نعمله.
4. جدول قبل/بعد.
5. شو انفحص فعلاً وشو لسا افتراض، والقرار المطلوب منه إن وجد.

To whoever builds: breadboard, state table, exact words in every language, and the code behaviour that must change.

## Gate: any "no" sends the work back
- [ ] I read the code path and wrote what the page changes and who uses it later.
- [ ] The goal is a need, not a feature, and its evidence is labelled.
- [ ] One concrete failing story exists, and the new design fixes it.
- [ ] I drew at least 3 flows and can say why two lost.
- [ ] Every click passes the four questions, including feedback.
- [ ] The goal's final action is visible in the state where it is needed.
- [ ] Labels match what the code does. Nothing is saved, sent, spent or ticked silently.
- [ ] All states in step 6 are designed, with real words.
- [ ] Arabic RTL, 390 px, long names, mixed Arabic and Latin text were checked.
- [ ] The before/after table shows a gain in the flow, and no important task got worse.
- [ ] If you print it in grey, the improvement is still there.
- [ ] `BRAND.md` and recorded decisions are respected; any change to them is asked, not made.
- [ ] Unproved claims are marked as unproved.


