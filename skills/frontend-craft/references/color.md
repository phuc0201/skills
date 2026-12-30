# Color

**Give every color a role**: background, surface, text, muted text, line, accent, and on-accent (text on the accent). Status colors (success, warning, danger) come after and are used only for status. If two colors share a role, drop one.

**Keep one tone.** Work in OKLCH, where equal numbers look equal:

- Tint the neutrals slightly toward the accent's hue or its opposite, all in the same direction. Mixed warm and cool grays are the usual reason a page looks assembled.
- Hold chroma in one band. A muted palette with one saturated stranger looks like a mistake, unless that stranger is the accent.
- Shift the status colors toward the palette's chroma and lightness. Stock red and green rarely belong.

**Take hues from the subject**: its materials, places, packaging, photographs. When there are product photos, sample them, because the palette has to live beside them.

**Proportion decides the feeling** more than hue does. State it: for example background 70, text and surfaces 25, accent 5. An accent on everything accents nothing. A page flooded with its brand color is also a valid, deliberate choice.

**Contrast**: 4.5:1 for text, 3:1 for large text (24px, or 19px bold) and for the edges of controls. List every text and background pair under `contrast` in `DESIGN.md`; the checker computes them. Never let color alone carry meaning.

**Dark mode** only when asked for or when the setting calls for it. It is a second palette with its own lightness steps and lower chroma, not an inversion.

**Culture**: check what a color means to the audience. In Vietnam and China red reads as luck and celebration as well as danger, and white can suggest mourning in some settings.
