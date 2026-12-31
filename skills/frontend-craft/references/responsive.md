# Responsive

A narrow screen is a different situation, not a smaller picture: one hand, one thing visible at a time, often a hurry. Design it as its own layout from the same content and tokens.

## Plan before coding

Write a **width plan**, and draw it in the wireframe: a row for each section, a column for each range, and in each cell what the section *becomes*.

| Section | Phone (360 to 599) | Tablet (600 to 1023) | Desktop (1024 up) |
| --- | --- | --- | --- |
| Timeline (example) | Same control, tapped step by step, one step's text shown | Bar on top, text and quote in two columns | Full bar with detail beside it |

"Stacks" is allowed in a cell only when reading the items one after another is what the user wants there. Otherwise use one of these:

- **Keep it interactive.** A tab set, timeline or picker stays a compact control. Unfolding all its panels makes the page long and loses the signature.
- **Swipe sideways** for peers people browse (products, people, photos), with the next item visibly cut off and scroll snapping. Things people must compare or not miss stay in a list.
- **Disclose**: show the line that decides, put the rest behind a tap (answers, specifications, filters in a sheet).
- **Condense**: a card becomes a row with a small image; a table becomes rows with the two or three fields that identify and decide, or keeps its first column fixed and scrolls inside its own area.
- **Split the task**: a long form or booking becomes short steps, each showing what was already chosen.
- **Reorder or cut**: the answer to the main doubt and the way to act come earlier. Decoration that only filled width goes. Source order still matches reading order.

## Phone

- **The main action is always near.** When it lies more than about two screens away, keep it reachable: a header button or a bottom bar that states the choice and price. Hide the bar while the real form or button is on screen, and leave room so it covers nothing.
- **The header becomes one compact row**: logo, at most one key action, and a **menu button** (hamburger icon, 44px, accessible name). With three or more links they go into the menu, **even when they would fit** or wrap neatly: a row of links takes the space and attention the first screen needs. The header stays 48 to 56px high.
  - The open menu is a designed panel: large rows of 48px or more, the current page marked, the main action and contact at the end, closed by its button, Escape, a tap outside, and choosing a link.
  - Instead of a menu, an **app** with 2 to 5 equal areas used all the time takes a labelled bottom bar. Never both the desktop row and a menu.
- **Not breaking is not enough.** For each desktop part ask what it costs on a phone in height and attention, and what form a phone would give it. Toolbars, filter rows, tab rows, breadcrumbs, top info bars and link columns in the footer all collapse, scroll or fold the same way.
- **Length is a budget.** Above roughly 1.5 times the desktop page height, or 8 to 9 screens for a landing page, go through the plan again and shorten the longest sections.
- Vertical space shrinks more than type does. Headlines break into sensible lines in the real language; body stays at 16px or more.
- Touch targets are 44px or more with space between. Fields have 16px text (smaller makes iOS zoom in), the right `inputmode` and `autocomplete`. Nothing depends on hover.
- Use `svh`/`dvh` for full-height areas and `env(safe-area-inset-*)` for bars at the edges.

## Tablet

This range is where layouts are usually neglected: a stretched phone or a squeezed desktop. Signs: one column of text with half the width empty, one photo filling the screen, fields 700px wide, a five-link nav gone although it fits. Use the width: two columns for list and detail, picture beside text, two by two for four items.

Portrait and landscape differ too: at 1024 by 768 a tall header and a filter bar leave half a screen of content. Tablets are touched, so the phone rules on targets and hover hold here.

## Large screens

At 1920, text keeps its measure, and the design decides what the extra width is for: image to the edge, a wider grid, or margins on purpose. Check that the photo's subject is still in frame.

## Parts that usually break

| Part | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| Header | Logo, one action, menu button; one row | All links if they fit on one line, else the menu | All links |
| First screen | Claim, action, then a cropped picture whose top is already visible | Two columns, or picture as a band above | Uneven columns |
| Four to six peers | Rows with a small image, or a strip | 2 or 3 columns | 3 or 4 columns |
| Comparison table | First column fixed and the rest scrolls, or choose two to compare | Full table, tighter | Full table |
| Data table | Rows of two lines: name and status, then two figures | Fewer columns, the rest in the detail | All columns |
| Filters | Button with a count, opens a sheet | Bar on top | Side column or bar |
| List and detail | Two screens, with back | Two panels, 40/60 | Two or three panels |
| Form | One column, action at the end of the thumb's reach | One column, 480 to 600px wide, summary beside it | The same |
| Dialog | Sheet from the bottom or full screen | Centered | Centered |
| Footer | Contact first, link groups folded | Two or three columns | One row of columns |
| Chart | Fewer ticks, taller shape | Full | Full, labels beside lines |

## Text over photos

The photo and the text move independently, so they collide at widths nobody looked at, usually 900 to 1200. Give the text its own area until the picture has enough quiet space for it, set `object-position` for each range, and switch to a different crop with `<picture>` when the subject no longer fits.

## Code

- Write the phone layout as the base and add `min-width` rules, in an existing project unless it does the opposite.
- **Break where the content breaks.** Drag the width slowly from 320 to 1920 and add a breakpoint where a line, a photo or a row goes wrong; the ranges above are for planning.
- Components that appear in places of different width respond to their container (`@container`), the page to the viewport.
- Prefer layouts that adapt by themselves: `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`, `flex-wrap`, `clamp()`. Check for orphans: three buttons and one alone on the next row looks like an accident.
- **Sizes that flow**: type and section spacing between the phone and desktop values with `clamp()`, for example `clamp(1.75rem, 1.2rem + 2.4vw, 3.25rem)`. Keep a `rem` part, so enlarged text still grows. Body text hardly changes.
- Grid and flex children that hold long words, tables or code need `min-width: 0`; columns are `minmax(0, 1fr)`. Long Vietnamese or product names wrap; codes and links get `overflow-wrap: anywhere`.
- No fixed heights on anything that holds text, and no fixed widths over 320px. `100vw` includes the scrollbar and causes sideways scrolling; use `100%`.
- Wrap hover effects in `@media (hover: hover)`.
- One set of three or four breakpoints for the page, kept in one place; components use their container.
- Hiding a whole section with `display: none` and repeating it elsewhere means two copies to keep and to read aloud. Reorder with grid first.
- Send phone-sized images with `srcset` and `sizes`.

## Check

`node <this skill>/scripts/shots.mjs <url or file> --out <folder>` takes full-page screenshots at 375, 768, 1024, 1440 and 1920 and reports sideways overflow, small touch targets, small field text, tiny text, over-long lines and phone length. It then tries every 40px from 320 to 1920 for overflow, since pages break most often between the widths people test. It needs Chrome or Edge; otherwise use whatever browser tool you have at the same widths.

Fix every overflow, and every small target or tiny text unless you can say why it is right. A clean report only means nothing measurable is wrong. Look at **every** width, not only the ends, and at the phone screen by screen (`--fold` captures just the first screen). Then:

1. Does each cell of the width plan look like what it says? On the phone, is the header one row with a menu button, and how much of the first screen is left for content?
2. **Test**: cover the desktop version. Would the phone and the tablet each pass as designed for that device?
3. On the phone, do the main task from start to finish by tapping. Count the screens scrolled before acting.
4. Is the signature still there at every width?
5. At 320px and with text enlarged to 200%, does everything still fit and work?
