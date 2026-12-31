# Composition: making a page look designed

For pages that must win someone over (marketing, commerce, reading). A page can pass every check on contrast, grid and overflow and still look generated, because each section is the same tidy block on the same ground. This file is about what to do instead of only what to avoid. Values are starting points in professional practice.

## The floor

A direction is not ready to show until it has all six:

1. **A centerpiece**: one section built from the subject that does something for the visitor (below).
2. **A first screen that could belong to nobody else**, by its picture, its words or a working piece of the product.
3. **At least three clearly different grounds** down the page: light, a deep or strong one, a tint, a full-width picture. Neighbours differ, and the change follows the change of subject. White next to `#f8f9fa` is one ground.
4. **No two neighbouring sections with the same build**, and no way of opening a section used more than twice.
5. **Real contrast of size**: the largest text at least 3.5 times the body on desktop and about 2.2 times on phones; one picture or figure that is far larger than the others.
6. **Pictures all the way down, not only at the top.** When the subject is a place, a product, food, a treatment or people, at least half of the sections carry a photograph, never more than two sections in a row go without, and one below the first screen is large. That is usually 5 to 8 photographs on a full page and at least 3 in a preview. Each is used once and shows something the text cannot. The centerpiece and drawings come on top of this count. Get them by the shot list in [photos.md](photos.md).

**Quiet is not plain.** A calm page has fewer, larger, better things: one generous photograph, big readable type, deep color over a whole section, room around it. Small gray text on white with thin lines is not calm, it is unfinished.

## The centerpiece

Take something from the subject's own world that carries information, and let the visitor use or read it. A photo with text over it, a font pairing or a color is **not** a centerpiece.

1. List the objects, documents, diagrams and measures that people in this field really use.
2. Choose the one that answers the visitor's main doubt.
3. Draw it large (half the screen or more), in the direction's own colors, with real content, in SVG or HTML. Make it respond where that helps deciding.

| Subject | Weak | A centerpiece |
| --- | --- | --- |
| Dental clinic; doubt: pain and cost | Five services in a list | The two arches of teeth as dentists chart them: touch a tooth or a complaint, and see what is done, how long, what it feels like, the price |
| Coffee roaster; doubt: will I like it | Three bag cards | A map of taste, from light to dark, sharp to round, with every bag placed on it |
| Moving company; doubt: hidden cost | Four steps with icons | A floor plan to fill with your rooms, and the van and price that follow |
| Language school; doubt: is it my level | A level table | One real paragraph that grows harder line by line; stop where you stop understanding |

These show the way of thinking. Find this project's own; do not reuse one because it is written here.

## Building sections

Give each section a build that comes from its content, then set it with conviction. Some builds, with sizes for 1440px:

- **Statement**: one sentence at 56 to 96px over 8 to 10 columns, on a strong ground, little else. For the promise or the answer to the main doubt.
- **Picture with a margin note**: a photograph over 8 or 9 columns or to the screen edge, 560px high or more, with a short text beside or below its corner.
- **Overlap**: a block of text or a table that crosses the edge between two grounds or a picture, by 64 to 120px, to tie them together.
- **Big figure**: a price, time or number at 120 to 200px with one line that explains it. Only a true figure.
- **Ledger**: a price list or schedule set as fine print work: names at 20 to 24px, leaders or generous rows, groups with their own headings. All groups visible beats tabs when there are under about 20 rows.
- **Uneven pair**: 4/8 or 3/9, the narrow side holding heading and note, sticky while the wide side scrolls.
- **Index**: items as large lines of text (28 to 40px) whose picture or detail appears beside them.
- **Sequence**: steps joined by what really passes between them (time, a document, a tooth's condition), not by numbers in squares.
- **People**: real portraits large, or, with none, their words and what they treat, set as text. No circles with initials.
- **Closing**: the form or action on a strong ground, full width, with the answer to the last doubt beside it.

**Headings**: vary place and size with importance. One may stand in the margin, one run across the page, one be the first line of the content itself. A heading, a gray line under it and tabs at the right, again and again, is the clearest sign of a generated page.

**Detail** that makes it feel made: a line that starts at a column and runs off the screen; figures set in the display face; captions with real facts; a drawn mark taken from the centerpiece used once or twice again; a footer that is composed and not a leftover.

## Photo with text over it

When the user wants a banner:

- Choose the picture for its empty area, or extend the ground beside it. **If the veil has to hide the picture for the text to be read, the picture or the crop is wrong.** Faces stay clear of text and veil.
- A veil belongs to the picture: tinted from its own dark or light tone, strongest under the text, gone by the middle. No white fog over people, no gray box.
- Set the text large and short. Move hours, address and promises to a strip below; claim, two buttons and three small facts on a photo is everyone's first screen.
- On phones, picture above and text on solid ground, or a tall crop with the subject in the upper half.

## With little material

First make sure it really is little: "the user sent no photos" is not, and neither is one search without luck. Work through the shot list in [photos.md](photos.md). Only when the subject has nothing to photograph (software, advice, writing), or the user wants no photographs, does the page go with type, color, drawing and the centerpiece; say so when you show it. A photo of equipment does not stand in for a map, and a product cut out on white does not sit beside a warm photograph.

## Review: the first version is a draft

Do this on screenshots, after the preview and again after the build:

1. `node <this skill>/scripts/sameness.mjs <page>` counts grounds, repeated openings, size contrast, and missing, broken and reused pictures. Settle each finding.
2. Shrink the full page to 300px wide. Can you name each section by its shape? Is there a high point?
3. Name the **three weakest sections**. Rebuild each with another build from above, then compare old and new side by side.
4. Cover the logo: what would make someone remember this page tomorrow? If the answer is a color or a font, the centerpiece is missing.
