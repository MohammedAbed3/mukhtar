# Forms, states, errors

Control size, focus and ARIA belong to `better-accessibility`; the sentence style belongs to `better-writing`. This file is about what to ask and what must exist.

## Before the form: question list [GOV]
| Question | Used by / for | Who must answer | Can we know it already? | If wrong? |
|---|---|---|---|---|
No entry in column 2: delete the question. Entry in column 4: prefill and let them change it.

Then:
- mark the **optional** ones in words, not the required ones with a star; [GOV]
- allow "I don't know" when it is an honest answer; [GOV]
- explain why you ask for anything private; [US]
- keep entered text after every error and every return; [GOV]
- accept spaces, dashes, Arabic digits and pasted junk, then clean it yourself; [GOV, Arabic digits: general knowledge]
- check after they try to continue, not while they are still typing, except for limits they cannot see; [GOV]
- the server always checks, whatever the browser did; [GOV]
- before something important is sent: one page with the answers and a change link on each, returning to the same page. [GOV]

GOV.UK and USWDS differ on inline validation. Our default: on submit, with inline only where it saves real work (character limit, name already used). [team rule]

## State table, one per place
| State | Must show |
|---|---|
| First time | What this is for, one action, what will appear |
| Empty after use | Why it is empty (done, filtered, deleted) and the way back |
| Loading, up to a few seconds | What is loading, layout that does not jump |
| Long work | Real expected time, current stage if known, whether leaving is safe, where the result will appear |
| Partial | What worked, what did not, retry only that |
| One / many | 1, 12 and 500 items; the longest name |
| Error | What happened, what to do, their input kept |
| Not allowed / no credit | Say it **before** the work, with the way forward. This is a page or notice, not a field error [GOV] |
| Success | Seen near the action: what changed, what comes next, undo if possible |
| Stale | When something was checked, if the truth can change (price, stock, domain) |
| Offline | What still works |

## Errors by cause [HCI 37.1]
| Kind | Example | Design answer |
|---|---|---|
| Slip: right plan, wrong finger | Tapped delete beside edit | Distance, undo |
| Lapse: forgot a step | Left without saving | Autosave, draft, visible unfinished state |
| Mistake: wrong belief | Thought "check" does not save | Fix the label or the behaviour; a confirm box will not help |

People blame themselves for mistakes the system caused. If two people make the same error, it is ours. [team rule]

## Error message check [GOV]
Uses the same words as the label. Says how to fix it. No "invalid", "forbidden", "oops", no blame. Shown by the field, and listed on top if there are several, each linking to its field. [GOV][W3C]

| Bad | Good (en) | Good (ar, fusha) |
|---|---|---|
| Invalid name | Enter a name with at least 2 letters or numbers | أدخل اسمًا من حرفين أو رقمين على الأقل |
| Error 422 | This name can't be a web address. Type it in Latin letters | لا يمكن تحويل هذا الاسم إلى نطاق. اكتبه بحروف لاتينية |
| Something went wrong | We couldn't reach the registry. Your text is saved. Try again | تعذّر الاتصال بجهة التسجيل. نصّك محفوظ، حاول مجددًا |

Write "saved", "free" or "sent" only if the code makes it true.

## Silent effects to hunt for
Search the controller for everything a request writes, and compare with the button:
- check or preview that also saves;
- save that also marks a task done;
- a retry that spends credit again;
- an edit that changes another document;
- a delete that affects other people.
Each one needs a new behaviour or an honest label.
