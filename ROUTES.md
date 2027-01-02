# خط سير الشغل

كل شغل نهائي بيمرّ على اللي بيفحصه قبل ما يوصلك. السؤال والفكرة والمسودة ما بتمرّ على حدا. الصانع بيضل مسؤول عن شغله من أول لآخر.

| الشغل | الصانع | قبل التنفيذ | بعد التنفيذ (بالتوازي) | آخر خطوة |
|---|---|---|---|---|
| فيديو | social-video | legal على النص والادعاءات، قبل الرندر | reviewer على الفيديو نفسه | oversight |
| صورة، منشور، إعلان | social-designer | لا شيء | legal + reviewer | oversight |
| خطة ماركتينج أو نص | marketing | لا شيء | legal + accounting + reviewer | oversight |
| تصميم UX/UI | ux-designer | لا شيء | reviewer، ومعه security إذا في دخول أو دفع أو رفع ملفات | oversight |
| سياسة أو عقد | legal | لا شيء | reviewer | oversight |
| تكاليف وتسعير | accounting | لا شيء | reviewer | oversight |
| شغل لأكثر من موظف | المساعد | marketing يكتب الرسالة أولاً | كل صانع بخطه، ثم reviewer على الكل سوا | oversight |

مراجعة **سريعة** = reviewer فقط. **بدون** = الصانع يفحص حاله. الاختيار من الصفحة، والأصل كاملة.

## Rules (agents)
1. **What each check answers.** legal: claims that cannot be proven, other people's rights (music, pictures, logos, faces, fonts), privacy, platform advertising rules. accounting: every number, price, budget and its source. reviewer: does it do what the owner asked, is it good enough to publish (for a picture: would it stop a person who scrolls), identity (`BRAND.md`), language, every size and version, signs of AI-made work. security: login, payment, uploads, secrets. oversight: did the checks really happen on the final files, was every note closed or answered, nothing published, their decisions respected.
2. **Brief for a check:** the owner's own words, full file paths, project and identity file, language and audience, what is already known to be missing. Do not write that it is good. Ask for at most 7 notes, each marked **must fix** or **could be better**, with place and fix.
3. **Fix once.** Correct every "must fix". Then send only the changed points back to the same checker, once. If you disagree with a note, do not ignore it: write why in `REVIEW.md`. At most two rounds; what is left goes to the owner as a short choice.
4. **`REVIEW.md`** beside the work: a table `check | verdict | must fix | what was done`. One line each. Checkers are read-only, the maker writes it.
5. **oversight comes last, alone,** and gets `REVIEW.md` and the final files. It does not judge taste again.
6. **Cheap first.** A video's script is checked before rendering. Do not render all versions before one version passed.
7. **To the owner:** the file first, then 1 to 3 lines: what the checks changed, what needs a decision. Not the reports.
8. Passing the checks is not permission to publish, send or pay. Only the owner gives that.
