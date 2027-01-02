# Is the new design really better?

"Good" exists only for a person, a task and a situation. [HCI 40.2] So compare designs by running the **same stories** through both.

## Step A. Name the kind of change
| Kind | Changes | May claim |
|---|---|---|
| Restyle | look only | nicer, clearer look, closer to brand |
| Rearrange | order, place, labels, visibility | easier to find or understand |
| Rework | steps, states, what the system does | the job itself is better |
Grey test: remove colour and decoration from before and after. If flow, words, order and states are the same, it is a **restyle**. If the owner asked for better UX, a restyle is not an answer.

## Step B. Compare, story by story
| | Today | New |
|---|---|---|
| Steps to the real goal | | |
| Decisions to think about | | |
| Things to remember | | |
| Waits, and can they leave? | | |
| Traps (belief differs from system) | | |
| Dead ends and raw errors | | |
| Walkthrough defects | | |
| Phone, Arabic RTL | | |
| What existing users must relearn | | |
| What was lost | | |
Count the same way in both columns. Write "not checked" where you did not check.

## Step C. Verdict [team rule]
- **Better:** the failing story now works, no frequent or costly story got worse, and every loss was agreed.
- **Different:** gains and losses are mixed, or only the look changed. Say "different".
- **Worse:** a trap was added, the final action moved further away, or a used ability vanished.

Compare **down to today's reality**, not up to an ideal. [SU] That also tells you when to stop.
Steps alone do not decide: fewer clicks with a hidden side effect is worse.

## Step D. Attack your own design
- Do nothing: what would people lose?
- Smallest change: could new words or one moved button give most of the gain? If yes, offer that first.
- Who gets worse off: daily user, beginner, Arabic reader, free plan, phone?
- What must be true for this to work, and did we check it?

## Strength of proof
| Proof | You may say |
|---|---|
| Walkthrough by you | "should fix", "expected" |
| Seen working in a browser | "works", not "easier" |
| 4 to 8 suitable people tried it | "these people could / could not, here is where" |
| Numbers from real use, before and after | "completion went from x to y" |

Limits to remember: in one comparison a walkthrough found about half the problems that a user test found. [HCI 41.3] Evaluators also see different things: in one study about half the problems were found by only one of four. [HCI 42.3] A second reader (another agent or person) is worth having.

---

# Testing with few people

**Who:** real or likely users. 4 to 8 per round is typical. [GOV] If only friends are available, use them for wording and dead ends, and say they are not the audience. Let anyone refuse or stop without a reason. [TCUID]

**What:** 2 to 4 tasks from your stories, whole jobs. Do not use the words that are on the buttons. [KO]
- Weak: "Save a name and use it."
- Good: «تطبيقك جاهز للنشر وما إله اسم. وصّله لاسم نهائي.»

**With what:** paper screens or a clickable draft is enough early on. If someone goes where no screen exists, write where they wanted to go: that is a finding. [TCUID]

**Before:** try the whole session once with a colleague. [TCUID][GOV]

**Script**
> نحن نختبر الصفحة، وليس أنت. إذا تعثرت فالمشكلة منها. احكِ بصوت عالٍ ما تفكر فيه. لن أجيب عن أسئلتك أثناء المهمة، لكن قلها. يمكنك التوقف متى شئت.

**During:** watch and stay quiet. After a long silence, say only "keep talking"; 30 s is a common limit. [HCI 42.2] Do not explain, point or ask "why did you click that?" in the middle. Help only if they would otherwise stop, and note that you helped. [TCUID]

**Write down:** what they did and said, not what you think it means. [GOV] A problem is: gives up, more than 3 minutes stuck, a wrong result they believe is right, a wrong first click, surprise, annoyance. [HCI 42.3, first click: general knowledge]

**Do not trust:** "I like it", scores out of ten after a test [TCUID], explanations of why they missed something [KO], or timing measured while they talk aloud. [TCUID]

**After:** same day. For each problem: what happened, cause, cost to the person, how many, how hard to fix. Fix everything important and everything easy. [TCUID] Then test again with other people.

**Comparing two versions with numbers** needs many people: about 64 per version to have an 80% chance of detecting a medium difference. [HCI 43.3] With 5 people, do not publish percentages and do not call an A/B winner.

## After release
- Completion rate = finished / started, without staff and test accounts. [GOV] Define both ends before release, and read today's value first.
- "Finished" is the real goal, not the click.
- Also watch: same action repeated quickly, going back, errors, support questions on that page.
- If nothing is measured today, say it. Propose the smallest count, and ask legal if it touches personal data.
