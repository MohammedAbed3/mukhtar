# Arabic type in a picture
Source for rows marked [W3C]: Arabic & Persian Layout Requirements, W3C Group Draft Note, 2 Oct 2025, https://www.w3.org/TR/alreq/ (sections 3.2, 4, 6, 7). Others: `[house]` tested on our renders, `[general knowledge]`.

| Matter | Rule | In CSS / HTML |
|---|---|---|
| Direction | base direction decides the order of mixed runs and where neutral marks fall [W3C] | `<html lang="ar" dir="rtl">`; wrap Latin names, numbers with signs, URLs in `<bdi>` or `<span dir="ltr">` |
| Joining | only gaps after non-joining letters may move; moving joined letters apart is wrong [W3C] | `letter-spacing:0` always; never split a word into spans that are positioned one by one |
| Stretching | emphasis is made by extending the join, not by tracking; at few chosen joins, and not several in one word [W3C] | one short tatweel at most, or none. Ask before stretching a brand name |
| Lam-alef | the joined form is required [W3C] | use a font with Arabic shaping; check لا لأ لإ لآ |
| Transparency | letters overlap at the joins, so translucent letters show dark spots [W3C] | use a mixed solid colour, or put `opacity` on the whole element and look at the joins |
| Outline | a border on each glyph cuts through the joins; outlines must be merged first [W3C] | avoid. If needed `paint-order:stroke fill` with a solid fill, then look closely `[general knowledge]` |
| One coloured letter | allowed, but it must stay joined and keep its form [W3C] | colour-only `<span>`, check the join at 200% |
| Line height | Arabic goes further above and below the line than Latin [W3C] | headline 1.35 to 1.5, text 1.6 to 1.8 `[house]`; then look for dots and tanween touching the next line |
| Lines | break between words; no hyphens [W3C] | choose the breaks yourself with `<br>`; never leave one short word or و alone |
| Alignment | right aligned is normal [W3C] | no justified text in a picture |
| Digits | 0-9 and ٠-٩ are both used; do not mix in one picture. ٠-٩ take ٫ decimal and ٬ thousands [W3C] | follow the product's own screens |
| Percent and currency | position depends on digit family and region [W3C] | keep number and sign in one `<bdi>`, read the exported picture aloud |
| Dates, phone, 12-15 | weak direction can reverse them [W3C] | `dir="ltr"` on the number group |
| Italics | slanted Arabic is not a tradition of emphasis `[general knowledge]` | `font-style:normal`; use weight or size |
| Two scripts | match by apparent size, not the same number; Arabic often needs about 5 to 15% more `[general knowledge]` | set Arabic first, then tune Latin beside it |

## Choosing a style
Use the brand's font. Only for a requested art word: Naskh is the normal reading form; Ruq'ah is compact, dark and plain, which is why it is liked in modern lettering; Thuluth belongs to large ceremonial words; Kufi is a loose name for several angular styles [W3C]. Do not use a calligraphic style to say "Arab" when the product is an app.

## Writing for the eye `[house]`
- Arabic headline: 3 to 9 words, two lines of near but not equal length, comma at the end of line one if the sentence turns there.
- Keep a name's vowel marks when the brand writes them. Elsewhere mark only a letter that could be misread.
- Write the Arabic first and the English freshly. Do not translate word for word and do not mirror the picture blindly: mirror arrows, reading order and crops; do not mirror logos, clocks, numbers, Latin words or photographs of people.

## Look at 200% before delivery
Joined everywhere; لا correct; dots present; shadda and tanween not hitting another line; full stop at the left end; brackets facing the right way; digits in order.
