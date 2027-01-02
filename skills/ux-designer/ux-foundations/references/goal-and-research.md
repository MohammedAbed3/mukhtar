# Goal and research

## Evidence you can get without a budget, best first
1. **Code and data of the product** (read-only): what people leave half done, which errors are logged, repeated actions.
2. **Support messages and reviews**, in the person's own words.
3. **Watching one person do the real job** with the current product, 20 minutes.
4. **Asking about the last time** it happened.
5. Opinions from inside the team. These are assumptions until checked. [GOV]

Why watching beats asking: people leave things out, cannot describe habits, want to look good, and cannot predict what they would use. [HCI 11.6] So never design from "would you use...?".

Look at people who **failed or struggled**, not only the happy ones. [GOV]

## Questions that work

| Instead of | Ask |
|---|---|
| Do you like this page? | Show me how you did it last time |
| Would you use a calendar? | When did you last need one? What were you doing? What did you do instead? [SU] |
| Is it easy? (leading) | Tell me about doing this |
| Why did you stop using X? (assumes they used it) | Which tools do you use for this? |
| Should we add a filter? | How do you find the one you want today? |

Arabic versions, dialect for interviews only: «احكيلي عن آخر مرة عملت هالشي»، «شو كنت بتعمل وقتها؟»، «شو عملت بدالها؟». Avoid «مش سهل؟» because it pushes an answer.

Leading and loaded questions and double negatives spoil the answer. [KO]

## The need sentence
`When ... I need to ... so that ...` plus, if it matters, `As a ...` and `Because (limit) ...`. [GOV]

| Weak | Why | Better |
|---|---|---|
| I need a dashboard | A solution | When the month ends, I need to know who has not paid, so that I can call them |
| I need better UX | Says nothing | When I return after a week, I need to see where I stopped, so that I do not start again |
| I need to generate names | The tool's verb | When I am ready to publish, I need to settle on a name I can own, so that the icon and store page can use it |

## A good test story (baseline)
Write it so that two designs can be compared fairly: [TCUID]
- says **what**, never how ("change the due date of invoice 1042", not "open the edit menu");
- uses real, ugly data: the long Arabic company name, the 7-digit price, two customers with the same first name. A file list failed in the field because all test names were short;
- is a **whole job**: a phone bank passed tests of each function and failed when people had to check one thing and then act on it;
- covers the edges: where does the input come from, where does the result go next;
- names the person and what they already know.

Two or three stories are enough for a screen: the common one, the one that hurts most, the first-time one. [team rule]

## When there are no users to ask
Say it. Then:
1. Write the story as an assumption.
2. Mark the **one assumption** that would sink the design if false.
3. Give the cheapest check for it (read a log, ask 1 person, show a paper screen).
4. Design so that being wrong is cheap to undo.
Never invent a person, quote or number. A persona without data is fiction. [KO]

## Problem statement check
Bad: "make it easier". Good: who, when, what goes wrong, what it costs them, what causes it. [KO] If the cause is missing, you are about to fix the symptom.

Example of finding the cause: a customer asked for complex permission rules. The real event was one person archiving a file without knowing it vanished for everyone. A warning on the action solved it in a day. [SU]
