# Color

**Give every color a role**: background, surface, text, muted text, line, accent, and on-accent (text on the accent). Status colors (success, warning, danger) come after and are used only for status. If two colors share a role, drop one.

**Keep one tone.** Work in OKLCH, where equal numbers look equal:

- Tint the neutrals slightly toward the accent's hue or its opposite, all in the same direction. Mixed warm and cool grays are the usual reason a page looks assembled.
- Hold chroma in one band, high or low. Several saturated colors sit well together when their chroma is close and one of them clearly leads. A muted palette with one saturated stranger looks like a mistake, unless that stranger is the accent.
- Shift the status colors toward the palette's chroma and lightness. Stock red and green rarely belong.

**Take hues from real things, by this procedure.** The first palette that comes to mind is a habit: it comes back on every project, whatever the subject.

1. Write that first palette down and set it aside.
2. List six real, colored things from this subject's world: a material, a place at a certain hour, a tool, a package, a garment, a surface. "Celadon glaze where it pools", not "green".
3. Look at photos of three of them and read the actual colors, which are rarely the ones you imagine.
4. Give each direction a **different source and a different leading hue family**. Then name each color after its source in the tokens.
5. The habit palette may return only if one of those sources truly has it, and in one direction at most.

When there are product photos, the palette has to live beside them, so sample those first.

**Proportion decides the feeling** more than hue does. State it, by energy:

- **Quiet** (work, worry, hurry): background 70, text and surfaces 25, accent 5. Quiet is not gray: a tinted ground, such as lilac, sage or warm sand, carries the feeling.
- **Warm or vivid** (when the visitor should crave): two or three strong colors own whole sections and trade places down the page, with light sections between them to rest. The button color appears on nothing else that large.

Illustrations may use more hues than the interface. Give them their own named tokens beside the palette, so the leaves can have four greens without the buttons having them.

**Contrast**: 4.5:1 for text, 3:1 for large text (24px, or 19px bold) and for the edges of controls. List every text and background pair under `contrast` in `DESIGN.md`; the checker computes them. Never let color alone carry meaning.

**Dark mode** only when asked for or when the setting calls for it. It is a second palette with its own lightness steps and lower chroma, not an inversion.

**Culture**: check what a color means to the audience. In Vietnam and China red reads as luck and celebration as well as danger, and white can suggest mourning in some settings.
