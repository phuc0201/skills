# Color

Colors fail when they are picked one by one because each has a nice story. Choose them as a system, on the approved wireframe, in this order.

## 1. What is already decided

- **Brand colors and product photos** come first. Sample them; the palette lives beside them.
- **The color range of this field and topic.** People recognise what a site is about by its color before reading a word, so the palette starts inside that range. Find it, do not guess: open 4 to 6 well-known products of the same field in the user's market, note ground, leading hue, saturation and lightness of each, and write the range in one line ("light grounds, green to teal, medium saturation, one warm accent"). Add what the topic itself looks like: its materials, food, places, season.
- **Meanings already taken.** Red says error, amber warning, green success. In a tool full of statuses the accent stays away from all three. Red is also luck and sale in Vietnam and China; white can suggest mourning in some settings.
- **Where it is used**: outdoors on a phone wants strong contrast; eight hours a day wants calm grounds.

## 2. What color must do here

Write it before naming any hue: which single action the accent marks; which areas need telling apart; which statuses exist; whether pictures or the interface bring the color. **When the photos are colorful, the interface is nearly neutral.** When there are none, grounds and shapes carry it.

## 3. Choose the leading hue

1. List candidates from three places: the brand and photos; six real, colored things from the subject's world ("celadon glaze where it pools", not "green"), with the color read from a photo; and what the best products of this kind use.
2. Drop any that fails a question:
   - **Shown only the colors, would a stranger guess this field or topic**, or at least find it natural? A wrong guess (a clinic that looks like a nightclub, a bakery that looks like a bank) drops the hue.
   - Would this person, in the state they arrive in, find it fitting **without hearing the story behind it**?
   - Can it be told from the status colors on this screen?
   - Does it work as a button with readable text, and as a small mark on the ground color?
   - Does it flatter the photos: skin, food, wood, plants?
3. Of those left, take the one that fits best. Be distinctive **inside** the field's range: through the exact shade, the ground, the proportion and the second color, not by leaving the range. Leave it only when the brand color or the user asks for it.

The palette that came to mind first is often a habit. Keep it only if it wins against the others here. A source explains a color; it does not excuse one that looks wrong.

**The three directions** differ in color as far as the project allows. With a fixed brand color, vary the grounds, proportion and second color. With no brand, use different hues when several truly passed step 2; at least two of the three stay well inside the field's range, and one that stretches it says so. **Never bring in a weaker hue just to be different.**

## 4. Build the system

Work in OKLCH, where equal numbers look about equal. `node <this skill>/scripts/palette.mjs --ramp "#2f6b4f"` gives the steps of one hue.

1. **Neutrals first**, since they cover most of the screen: ground, surface, line, muted text, text. One hue for all of them, chroma about 0.003 to 0.02, tinted toward the leading hue or left truly neutral. Mixed warm and cool grays are the usual reason a page looks assembled.
2. **One accent** for the main action, links and selection. It has the highest chroma of anything in the interface, and nothing decorative uses it.
3. **A second color only with a job of its own** (a category, a section ground). It is quieter than the accent, or far from it in lightness. Two equally strong colors fight.
4. **Steps for use**: accent as a tint for selected rows, as itself for buttons, darker for hover and for text on the ground.
5. **Status colors**: success, warning, danger, info, brought to the palette's lightness and chroma, each with a pale ground and a dark text.
6. **Illustrations and charts** get their own named tokens.

**Name tokens in English by role** (`--color-accent`, `--color-surface`), over raw steps when needed (`--celadon-600`). If two colors share a role, drop one.

**Proportion decides the feeling** more than hue does:

- **Quiet** (work, worry, hurry): ground 70, text and surfaces 25, accent 5. Quiet is not gray or white: a tinted ground and at least one deep section carry the feeling.
- **Warm or vivid** (when the visitor should crave): one or two strong colors own whole sections, with light sections between to rest. The button color appears on nothing else that large.

## 5. Check by number, then by eye

`node <this skill>/scripts/palette.mjs bg=#.. surface=#.. text=#.. muted=#.. line=#.. field=#.. accent=#.. on-accent=#.. success=#.. danger=#..` reports contrast, grays that disagree, an accent that hides or reads as an error, and prints the pairs for `DESIGN.md`. Fix every FAIL; answer every "look".

Then apply it to the wireframe and look at the whole page beside its grayscale version:

| You see | Usually | Do |
| --- | --- | --- |
| Muddy, tired | Mid lightness and mid chroma everywhere | Lighter ground, darker text, one clearer accent |
| Loud, cheap | Several colors at full chroma over large areas | One leads; the rest lose chroma or area |
| Assembled from parts | Neutrals of different hue | One hue for every neutral |
| Flat, everything equal | Steps too close in lightness | Spread ground, surface and text further apart |
| Yellowed, aged | Cream ground plus brown text by habit | Cut the ground's chroma, or go neutral |
| The button gets lost | Accent used on headings, icons, borders too | Take it off everything that is not an action |
| Color looks fine, photos look ill | Ground hue fights the photos | Neutral ground, or sample it from them |
| Dull although "correct" | Text color with no relation, accent too dark | Tint the text slightly, raise the accent's chroma |

**Test**: hide the text and the logo. Do the colors still say this field or topic, and is it clear what to press? If they suggest another field, go back to step 3. Then swap the accent for its neighbour 40° away: if it is better, the first was chosen for its story.

**Contrast**: 4.5:1 for text, 3:1 for large text (24px, or 19px bold), for control edges and meaningful icons. List every text and background pair under `contrast` in `DESIGN.md`. Never let color alone carry meaning.

**Dark mode** only when asked for or when the setting calls for it. It is a second palette with its own steps: ground around 0.16 to 0.22 lightness, not black, higher surfaces lighter, accents lighter with less chroma.
