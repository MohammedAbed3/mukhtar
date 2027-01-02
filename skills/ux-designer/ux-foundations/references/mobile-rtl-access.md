# Mobile, Arabic and RTL, access: the decisions

CSS and ARIA details: `better-layout`, `better-accessibility`. Letter shaping and type: `better-typography`. Here: what to decide and check.

## Mobile
- Attention comes in short pieces. In one field study, looks at the phone lasted about 4 s on a busy street and over 10 s when seated. [HCI 29.1] So each screen must survive a look away: where am I, what is next, what I typed is still there.
- Menus and work share a small screen; every permanent bar takes space from the job. [HCI 29.1]
- Two columns become one **order**. Decide that order from the story, not from the desktop columns. After a submit, the result must not land under a second form.
- Do not assume privacy, a desk or good internet. [US]
- Never hide the only way to act behind hover.
- Test at 390 px and 320 px, with the keyboard open, on slow network.

## Arabic and RTL

### Direction [W3C]
- `dir="rtl"` and `lang="ar"` on `html`. Direction is content, so never set it only in CSS. `lang` alone does not set direction.
- Text from users or the database: `dir="auto"` on its tight wrapper, or `<bdi>`.
- A known Latin phrase inside Arabic (domain, email, file, code): wrap exactly that phrase with `dir="ltr"`.
- Mixed text breaks most often when the phrase starts or ends with punctuation, or stands beside a number or a list. Test exactly those.

### What mirrors [general knowledge, except where marked]
| Mirrors | Stays |
|---|---|
| Reading order, columns, back and next arrows, progress, drawer side | Digits inside a number [W3C], phone numbers, URLs, code, play button, clock, logos, charts of time unless the product decided otherwise |

Language switch: top corner at the line end (left in Arabic), names written in their own language, no flags, same page after switching, no automatic redirect by location. [US]

### Words and numbers
- Pick **one** digit style per product and keep it. 0-9 is usual in the Maghreb; ٠-٩ in the eastern Arab countries, but both are seen. [W3C, last part general knowledge] Ask once, then record it in `BRAND.md`.
- Digit style changes ordering beside Arabic text, so test "5%", "12-15 كغ", dates and prices on the real page. [W3C]
- Arabic breaks between words; do not design for hyphenation. [W3C]
- Never space letters apart, and do not use transparent or outlined letters before checking the joins. [W3C]
- Arabic is not shorter English: write it again from the goal. Plurals have several forms («اسمان»، «3 أسماء»، «11 اسمًا»); use the framework's plural rules, not a word glued to a number. [general knowledge]
- Input that must be Latin (domain, username): say it **before** typing. If the system converts «مفكرة» into `mfkr`, show the result and let the person edit it.

### RTL test strings
```
تطبيق FocusFox (الإصدار 2.1)!
focusfox.app - متاح
طلب رقم 1042، المبلغ 1,250.50 ₪
شركة الأمل الحديثة للتجارة العامة والمقاولات والاستيراد والتصدير المحدودة
```

## Access, as part of the flow
Ask at step 8, for the story itself:
- Can it be finished with the keyboard only, in the order of the job?
- With eyes closed: is every change announced (result found, item moved, error)?
- With zoom at 200%: is the action still near what it acts on?
- Without colour: can free and taken, done and not done, still be told apart?
- Is anything timed?
- Does a screen that reloads itself lose the person's place?
Then run `better-accessibility` for the numbers.
