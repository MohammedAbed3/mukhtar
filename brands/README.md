# ملف الهوية البصرية: `BRAND.md` داخل كل مشروع

ملف واحد اسمه `BRAND.md` في جذر مجلد المشروع (أو مجلد الواجهة إن كانت منفصلة). من يقرأه وحده يقدر يعمل فيديو أو صورة أو شعار مطابق للمشروع من غير ما يفتح الكود. إذا كان جذر المجلد نفسه يُنشر للعامة يكون الاسم `.BRAND.md`. المشروع بلا مجلد واجهة يُحفظ ملفه هنا باسم `<slug>.md`.

## كيف يُعمل
1. من الملفات الحقيقية فقط: ملف الألوان والخطوط (globals.css, app.css, tokens.css, theme, tailwind)، مكوّن الشعار، الأزرار، البطاقات، الخانات، الصفحة الرئيسية، CLAUDE.md. إن أمكن خذ لقطة للصفحة.
2. لا تكتب قيمة لم ترها. ما لم تجده اكتبه `not defined`. اذكر الملف المصدر لكل قسم.
3. الحقيقي بلا علامة. ما هو رأيك يأخذ `[proposal]` (غالباً الحركة والصوت في الفيديو).
4. لا أسرار، لا بيانات زبائن، لا مفاتيح.
5. ملف جديد واحد فقط. لا تعدّل أي ملف آخر في المشروع، ولا commit.

## الشكل (بالإنجليزية، أقل من 120 سطراً)
```
---
project: <الاسم كما في PROJECTS.md قبل القوس>
slug: <latin-slug>
colors: "#primary #accent #ground #text"
fonts: "<heading>, <body>"
radius: "<button> / <card>"
ui_languages: "ar, en"
video_arabic: <ar fusha | ps dialect | eg>   # لغة الفيديو بالعربي لهذا المشروع، تُحذف إن لم تُحسم
checked: <YYYY-MM-DD>
---
# <Name>: visual identity
**What / For / Language:** three short lines.
## Colours            table: role | hex | where used. Then the ratio: what dominates, what is rare. Gradients exactly.
## Typography         families per language, weights, sizes of h1/h2/body, line height, letter case, font files or source
## Shape              the curve: exact radius of button, input, card, image, badge; full pill, soft, squircle or sharp; border width and colour; shadow values; icon style (line/filled, stroke, set)
## Layout             spacing step, density, alignment, grid, signature layout habits
## Components         what a button, card, input and header look like in one line each, with values
## Logo               drawing, versions on light and dark, file path, clear space, never do
## Motif and images   pattern, illustration, mascot, photo style
## Motion             real durations and easings; then [proposal] pace and transitions for video
## Voice and sound    tone, register per language; [proposal] narrator type, BPM, instruments, signature sound
## Real screens       pages worth filming, route or file, and which languages they exist in
## Never              wrong colours, clichés, claims that are not true today
```

## متى يُحدَّث
ملفات المشروع هي المرجع. أي تغيير بالشكل مهما صغر (خط، حجمه، وزنه، لون، انحناء، زر، شعار) يُكتب في الملف بنفس المهمة. وقبل كل فيديو أو صورة أو تصميم أو نص: `node tools/brand-check.mjs "<مجلد المشروع>"`. قارن الألوان الأساسية بالملف المصدر، وإن تغيّرت حدّث `BRAND.md` و`checked`. ما يقوله صاحب المشاريع في الطلب يتقدم على الملف.
