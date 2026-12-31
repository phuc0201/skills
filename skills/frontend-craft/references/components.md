# UI details

The small decisions that separate a designed interface from an assembled one. Values are starting points in professional practice; the approved direction decides. Read the parts the screen uses.

## Rhythm

- Spacing comes from the scale only. Inside a control 8 to 12px, between related items 8 to 16, between groups 24 to 40, between page sections 64 to 128 on desktop and roughly 60% of that on phones.
- **Optical fixes**: horizontal padding of a button about twice its vertical; text beside an icon is centered on the letters, not the box; a round or triangular shape needs a slight nudge; a large heading's left edge may need -1 to -4px to line up with the text below.
- Controls on one row share one height. Three heights cover a product, for example 32, 40 and 48.

## Buttons

- Three ranks: **main** (filled, one per view), **secondary** (outline or tone), **quiet** (text). Two filled buttons side by side means nobody decided.
- States: rest, hover, focus, pressed, loading (keeps its width, says what it does), disabled. Hover shifts lightness by a visible step; pressed goes further the same way.
- Destructive is red only at the point of commitment, not on every row's bin icon.
- Order is the same everywhere. On phones the main action is full width and nearest the thumb.
- A link goes somewhere, a button does something. Links in text are underlined or otherwise marked by more than color.

## Fields

- Label 4 to 8px above, help text below the label or field, error in the same place as help so nothing jumps.
- The border must be seen (3:1). Focus is a clear ring of 2px or more. Error adds an icon and words to the red.
- Prefix or suffix for units and currency (`₫`, `kg`), so nobody has to type them.
- Radio and checkbox: the whole row is the target.

## Cards and lists

- A card is for one object that can be opened or moved. Text with a heading is not a card.
- One clear target per card; other actions are visibly separate. Titles clamp at two lines, and the row still aligns when one title is short.
- In a grid keep one image ratio, and keep the price, status and action at the same height across the row.
- A list row: what identifies it at the left, what decides at the right, the rest quieter below. Dividers or space, not both.

## Tables

- Text left, numbers right with tabular figures, headers aligned with their column. Units go in the header.
- Row height 36 to 44px when dense, 48 to 56 when relaxed. Rules between rows only; stripes when rows are very wide.
- The first column names the row and stays while scrolling sideways. Truncate the middle of codes, not the end, and show the full value on focus and hover.
- Row actions stay visible, or appear on hover **and** on focus **and** have a touch equivalent.

## Navigation and header

- Header 56 to 72px on desktop, 48 to 56 on phones. If it sticks, it gets a clear edge once content passes under it, and anchors get `scroll-margin-top`.
- The current item is marked by weight, a line or a tone, plus `aria-current`.
- On phones the links sit behind a menu button, not in a row ([responsive.md](responsive.md)). The menu is a real panel: large rows, the main action, contact, a close button where the open button was.

## Dialogs, sheets, menus

- Title says the question; the buttons answer it. Width 400 to 560px for decisions. On phones a sheet from the bottom with a visible way to close.
- The page behind does not scroll. Long content scrolls inside while title and actions stay.
- Menus open next to their trigger, stay on screen, and group with a line when over about seven items.

## Icons

- One set, one stroke weight, one size per context (16 with small text, 20 with body, 24 alone). Optical weight matches the text beside it.
- Icons with a label by default. Alone only for the universal few (search, close, menu, cart), with an accessible name.
- An icon earns its place by being recognised faster than the word. Decorating every heading with one does not.

## Pictures

- Reserve the space (`aspect-ratio`) so nothing jumps. Decide the look of a missing picture.
- Set the focal point with `object-position`. A picture that bleeds to an edge does so on purpose, on every width.

## Numbers and charts

- Label the data directly instead of a legend when there are up to about four series. Start bars at zero. Remove grid lines that nobody reads from.
- Pair a figure with its comparison and period: "128 đơn, +12% so với tuần trước".
- On phones: fewer ticks, the last value written out, the chart's message in its title.

## Finishing pass

Look at the screenshot at 200%:

1. Does each row's text, icon and control share one center line or baseline?
2. Are gaps that should be equal equal, and those that should differ clearly different?
3. Any heading with a single word on its last line? Use `text-wrap: balance` for headings, `pretty` for paragraphs.
4. Any text touching an edge, line or picture?
5. Tab through it: is focus visible on each background?
6. Do the same kinds of thing look the same on every screen?
