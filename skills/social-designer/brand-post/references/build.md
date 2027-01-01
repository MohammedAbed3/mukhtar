# Build
Needs Python with Pillow and a Chrome or Edge browser. One browser at a time. The export needs no internet.

## Skeleton
```html
<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>idea in words</title>
<style>
@font-face{font-family:Brand;src:url(400-arabic.woff2);font-weight:400;unicode-range:U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:Brand;src:url(400-latin.woff2);font-weight:400;unicode-range:U+0000-024F,U+2000-200B,U+2010-206F}
/* the same two lines for the bold file */
:root{--ground:#fff;--ink:#111;--accent:#000}            /* from BRAND.md */
*{margin:0;box-sizing:border-box}
.post{width:1080px;height:1350px;position:relative;overflow:hidden;background:var(--ground);color:var(--ink);font:400 38px/1.7 Brand}
h1{font-weight:600;font-size:92px;line-height:1.36}
</style>
<body><div class="post">
  <div data-bleed aria-hidden="true"><!-- decoration, may leave the margin --></div>
  <h1>السطر الأول،<br>والسطر الثاني.</h1>
</div></body></html>
```
- Copy font files beside the HTML: from the project's own `fonts` folder first, then `tools/fonts/<slug>/` (`font.json` lists weight, file and range). Arabic and Latin are separate files: without both, one script silently falls back.
- `data-bleed`: decoration, left out of the margin and size checks. Never put real copy in it to silence a failure.
- `data-bg="#222222"`: tells the contrast check the flat colour behind text that stands on an absolutely placed shape or picture.

## Starting sizes for 1080 wide `[house]`
Headline 84 to 130, support 36 to 44, small print 28 to 32, logo word 44 to 56. A 1080 picture on a phone is shown at about 0.36: 28 px becomes 10. Margin 72 to 96.

## Motif from the project's code
A motif the product draws by code (a seal, a pattern) is exported from that code to SVG, not redrawn by hand. Use demo data as its seed, never a real customer's.

## Changing one part of a letter
Render the letter alone in black at 1000 px, find its rows with Pillow (`getbbox` row by row), write the numbers in a CSS comment, then `clip-path:inset()` the part away and place the new object on the same centre. All positions scale with the font size.

## When it goes wrong
| You see | Cause | Do |
|---|---|---|
| whole picture shifted, half empty | something overflows in rtl | wrapper with `overflow:hidden` |
| another font in the Latin name or digits | Latin file missing | add the second `@font-face` |
| bold looks smeared | weight has no file, browser fakes it | use a real weight |
| thin lines shimmer on the phone sheet | stroke under about 1 px | thicker line or larger motif |
| logo and word not level | glyph box, not letter | align by the letter's visible body |
| text seems off the margin | round letters and side space | move a big glyph by its measured edge |
