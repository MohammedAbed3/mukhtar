# Flows, navigation, information architecture

## Breadboard, then layout [SU]
- **Place:** page, dialog, drawer, menu, message in chat, email.
- **Under it:** what can be done or read there. Words count as part of the interface.
- **Line:** where each action leads, including errors and "come back later".

Play the story on it. Typical questions it raises: did that action also do the other thing? How is it undone? Where do I manage it later? What if it was half done? Settle these now.

Make three flows that differ in **order, place or who does the work**:
A. the current one, repaired; B. the same job started from somewhere else; C. the system does the step and the person only confirms.
Different card shapes are not different flows.

## Count the cost

| Count | Meaning |
|---|---|
| Steps | taps, typing, page changes, long scrolls |
| Decisions | each choice the person must think about |
| Memory | anything carried from one screen to another |
| Waits | seconds where nothing can be done |
| Traps | places where the system state is not what the person believes |

Fewer steps is not the goal by itself. A step that prevents a costly error is worth keeping; a decision the system could make is not. One trap outweighs several extra taps. [team rule]

## Order of steps
- Ask first what may stop the person (not eligible, no credit, domain taken). [GOV]
- Easy before hard, and never ask twice for what you already know. [US][GOV]
- One thing per page for first-time or rare work. Combine for people who repeat the task all day. [GOV]
- The result of each step is used visibly by the next one.
- Every flow ends somewhere: done, what happens next, and how to find it again. [GOV]

## Choosing the structure

| The work is | Use |
|---|---|
| One job, clear order | Linear flow, back link, no menu noise [GOV] |
| Several jobs, done over days | Task list with few statuses; start with done / not done [GOV] |
| Repeated, no fixed order | Navigation [GOV] |
| Compare and choose | All candidates together, same facts in the same place, action on each |
| Look up one thing | Search plus good names |

Completed tasks stay quiet; unfinished ones draw the eye. [GOV] "Done" must mean the goal was reached, not that a button was touched.

## Grouping and naming
- Group by what people do together. In comparisons, meaningful grouping is usually the best order. [HCI 27.3]
- Do **not** reorder menus by how often items are used: in one study fixed positions won. [HCI 27.3]
- Prefer broad over deep. In Miller's study of 64 items, 4 or 8 choices per level beat both many levels and one long list. [HCI 27.3] Use it as a direction, not a law.
- Names must let people rule a group **out** quickly. "Window" does; "General" makes them look and find nothing. [HCI 27.3]
- People judge a link by its words and leave when the next place looks no better. Put the distinguishing word first. [HCI 21.3]
- Scope a page as the user sees the job, not as the database or team is divided. [GOV]

Quick check of names: give someone the menu only, and a goal ("you want to change the email on invoices"). Ask where they would go. Two of five people wrong means rename or regroup. [team rule]

## Hide or show

| Content | Do |
|---|---|
| Most people need it, or the decision depends on it | Visible |
| Some people need it | "Details" with a label that says what is inside [GOV] |
| Compared with something else | Never in separate tabs [GOV] |
| The final action | Never hidden |
| Rare settings | Behind one link, with the current values written beside it |

## Slow or fragile steps
Build the plain version that works, then improve it. [RWD] For each step: what happens with a slow connection, a double click, a closed tab, the back button? After pay or submit, back must show a clear message, not repeat the action. [GOV]

## Stress check before handing over [SU]
Go through the story in slow motion and ask: does this need something never built here? Are we assuming that a layout exists that we have not found? Is there a hard choice we are leaving to the builder? Write the answer next to the breadboard.
