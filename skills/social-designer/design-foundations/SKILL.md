---
name: design-foundations
description: Design judgement for a single picture - post, ad, cover, poster, carousel slide - drawn from real books. Use it to find the one idea, choose a composition, set hierarchy, grid, contrast, colour proportion and Latin or Arabic type, or to say exactly why a picture looks weak and what to change. For the step-by-step job with a brand, sizes and export use `brand-post`; this skill supplies the judgement inside it.
---
# Design foundations
The project's `BRAND.md` wins over everything here. These rules decide what the brand leaves open: the idea, the arrangement, the emphasis.
Source tags: [Dow] [Munsell] [Crane] [Johnston] [BCc] = BCcampus Graphic Design and Print Production Fundamentals, [Hopkins] [Butterick] [W3C] = Arabic & Persian Layout Requirements. `[house]` = learned on our own renders. `[general knowledge]` = not from a book we read. Details: `library/social-designer/SOURCES.md`.

## Work in this order
Spacing first, then dark and light, then colour. A weak proportion cannot be rescued by tone, and weak tone cannot be rescued by colour [Dow]. So: 1 idea, 2 arrangement in line, 3 two values, 4 colour, 5 type detail, 6 test.

## 1. The one idea
1. **One reader.** Picture one typical person, not a crowd, and ask of every element: would this help if I were standing in front of them? [Hopkins]
2. **What do they get?** Write their gain, not our wish to be chosen. "Buy my brand" is not an appeal [Hopkins].
3. **The most specific true fact** in the product that serves that gain. A general claim ("best", "easy", "trusted") leaves no mark; a checkable fact is believed [Hopkins]. Find it in the real product or its code. No fact found = no claim. Never supply a number.
4. **The headline picks its reader.** It must let the right person recognise himself and let others pass. A clever line that hides the subject loses the very people you want [Hopkins]. Write at least 10, keep 1.
5. **Turn message into concept.** The message is what we say; the concept is the picture that makes it land [BCc]. Try each on your fact, one line each, before choosing:

| Device [BCc] | Question to ask |
|---|---|
| metaphor | what object already means this to our reader? |
| part for whole | which single detail of the product stands for all of it? |
| amplification | what if that detail filled the frame? |
| changed scale | what should be absurdly big or small, and why? |
| understatement | what can we leave out because they know it? |
| analogy | what familiar thing works the same way? |
| type as image | can a letter, mark or word do the picture's work? |

6. **Show the good state,** the result they want, more than the problem [Hopkins]. His "positive beats negative" is 1923 experience, not a law: use as a default.
7. **The picture must argue.** Keep it only if it sells better than the same area filled with words; an odd picture that takes attention from the headline harms the ad [Hopkins].

Pass: a stranger can say the idea in one sentence of under 12 words without the word "and". Fail: the sentence would fit a competitor's logo equally well.

Hopkins also says to tell the whole story and distrust big type. That was for paid magazine space read at arm's length. In a feed the picture carries one claim; the caption or landing page tells the full story `[general knowledge]`.

## 2. Arrange: three genuinely different skeletons
Draw boxes only, no colour, no fonts. Make several, compare, keep one: choosing between many is how the eye is trained [Dow]. Different means a different organising system, not the same layout with moved text.

| System | Use when | Danger |
|---|---|---|
| Axis, off centre [BCc] | one statement, one object; energy with order | two halves of equal weight |
| Grid or modules [BCc] | real comparison, steps, several equal facts | reflex "three cards" with nothing to compare |
| Mirror symmetry [BCc] | calm, security, ceremony | predictable: make one part unusual or off axis |
| Rays or rings from a point [BCc] | one thing is the source or target | text scattered round it stops being readable |
| One form cropped by the frame | the motif is strong and known | cropped so far that nobody knows it |
| Full statement, type only | the sentence is the idea | ordinary sentence made big |

Then apply Dow's ways of making parts belong together:
- **Subordination:** one dominating element and everything else attached to it, by axis, by radiation or by size. If two things compete, shrink one to at most half.
- **Opposition:** vertical meets horizontal. Severe and strong. Good for law, finance, tools.
- **Transition:** a third line or shape softens that corner. Good for care, food, children.
- **Repetition:** only with deliberate spacing. A plain row of equal things has no value in itself. The gaps make a second pattern: look at them.
- **Symmetry:** repose. Cheap when used because nothing else came to mind.

Balance a big quiet shape with a small strong one. When you place a main mass, the eye asks for an answer: give a smaller related mass across from it, often on the diagonal [Crane]. Make the leading curve or angle recur at least once (logo step, card radius, crop edge) so that parts look related [Crane].
No formula (thirds, golden ratio) proves a layout is good; it is a starting line for the eye [Dow]. Try both, look, choose [Butterick].

## 3. Hierarchy and contrast
- **Three levels** of text: headline, support, small print [BCc]. A fourth needs a reason.
- **Differences must be obvious.** A slight contrast looks like a mistake [Johnston]. `[house]` working steps: size at least 2x between headline and support, 1.25x between support and small print, or change weight or colour clearly.
- Contrast can be size, weight, colour or form. Let one kind lead [BCc][Johnston]. If all are used together everything shouts.
- If all is emphasised, nothing is [Butterick]. One accent word at most, and often none.
- Large scale jumps give drama; small ones feel institutional [BCc]. Choose by the brand's voice.
- **White space is a shape.** Close things belong together, distant things do not [BCc]. Gap inside a group < half the gap between groups `[house]`. Do not enlarge things only to fill the canvas [Butterick].

## 4. Dark and light, before colour
Squint test made real: blur the picture and reduce it to three greys (`brand-post/scripts/export.py` does this). The grouped masses must still form a clear, pleasant shape [Dow].

| You see | Do |
|---|---|
| an even grey field | give one area the darkest value, empty the rest |
| three or more equal dark spots | merge two, or lighten all but one |
| the headline vanishes | more weight or size, or a flat ground behind it |
| the brightest or darkest spot is decoration | swap its value with the subject |

## 5. Colour as quantity
Judge three separate things: hue, value (light or dark), strength [Munsell][Dow]. When a scheme jars, find which of the three is wrong and change only that.
- **Small strong, large quiet.** A little powerful colour balances a big weak field; the same colour over a big area breaks the scheme [Munsell]. Follow the ratio in `BRAND.md`. If it gives none, start at 75% ground, 20% ink or second colour, 5% accent `[general knowledge]`, and measure by eye in the blurred version.
- **The accent marks meaning.** Give it to one thing: the action, the proof, or the word that matters.
- **Safe paths** from one brand colour: lighter and darker steps of it; then neighbours in hue, with a change of value. Opposite hues side by side stimulate each other and are for the inexpert a trap [Munsell].
- Pure full-strength colours everywhere shriek; the strength of one looks greater among greyed neighbours [Munsell][Dow].
- A palette outside `BRAND.md` needs the owner's word.

## 6. Type
Body text and labels:
- One family, two weights usually. Lettering is first readable, then fitting, then beautiful [Johnston].
- Look at the white inside and between letters, not only the black. Spacing between letters should look even, not measure equal [Johnston].
- Latin: reading text line height 1.2 to 1.45, 45 to 90 characters a line; capitals only for short labels, tracked 5 to 12%; lower case not tracked; centre only a few words [Butterick]. A headline may be tighter `[general knowledge]`.
- Dense block = tone and richness; open lines = elegance, attention on letter shapes. Choose one on purpose [Johnston].
- Ornament for the rare large word; plain forms for anything long [Johnston].

Type as image: enlarge until the counter and stroke read as shapes, crop or replace **one** part, and keep enough for instant recognition. Give it a job: it should carry the idea, not decorate it. Test at 130 px wide.

Arabic is not Latin turned round. Before setting any Arabic read `references/arabic-type.md`. The five that ruin a picture: letter-spacing above 0, broken joins, half-transparent letters, Latin line height, `12%` reordered inside a sentence.

## Check list: any "no" sends it back
1. Can the idea be said in one sentence, and would it look wrong under a competitor's logo?
2. Is every claim found in the real product today?
3. Were three different systems drawn, and can you say why two lost?
4. In the blurred grey version, is there one first place to look?
5. Is the accent colour on one meaning only, in the brand's ratio?
6. Are there at most three text levels, each clearly different?
7. Does each gap separate or join on purpose? Any element there only to fill space?
8. At 130 px wide, are the subject and the brand still known?
9. Arabic: joined, right to left, no tracking, dots and vowel marks free of the next line?
