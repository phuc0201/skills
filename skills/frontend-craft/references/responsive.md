# Responsive

A narrow screen is a different situation, not a smaller picture: one hand, one thing visible at a time, often a hurry. Design it as its own layout from the same content and tokens.

## Plan before coding

Write a **width plan**: a row for each section, a column for each range, and in each cell what the section *becomes*.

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
- **Navigation survives.** Links hidden from the header are reachable another way: a labelled menu, a bottom bar, or a short row of links.
- **Length is a budget.** Above roughly 1.5 times the desktop page height, or 8 to 9 screens for a landing page, go through the plan again and shorten the longest sections.
- Vertical space shrinks more than type does. Headlines break into sensible lines in the real language; body stays at 16px or more.
- Touch targets are 44px or more with space between. Fields have 16px text (smaller makes iOS zoom in), the right `inputmode` and `autocomplete`. Nothing depends on hover.
- Use `svh`/`dvh` for full-height areas and `env(safe-area-inset-*)` for bars at the edges.

## Tablet

This range is where layouts are usually neglected: a stretched phone or a squeezed desktop. Signs: one column of text with half the width empty, one photo filling the screen, fields 700px wide, a five-link nav gone although it fits. Use the width: two columns for list and detail, picture beside text, two by two for four items.

## Large screens

At 1920, text keeps its measure, and the design decides what the extra width is for: image to the edge, a wider grid, or margins on purpose. Check that the photo's subject is still in frame.

## Text over photos

The photo and the text move independently, so they collide at widths nobody looked at, usually 900 to 1200. Give the text its own area until the picture has enough quiet space for it, set `object-position` for each range, and switch to a different crop with `<picture>` when the subject no longer fits.

## Code

- Write the phone layout as the base and add `min-width` rules, in an existing project unless it does the opposite.
- **Break where the content breaks.** Drag the width slowly from 320 to 1920 and add a breakpoint where a line, a photo or a row goes wrong; the ranges above are for planning.
- Components that appear in places of different width respond to their container (`@container`), the page to the viewport.
- Prefer layouts that adapt by themselves: `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`, `flex-wrap`, `clamp()`. Check for orphans: three buttons and one alone on the next row looks like an accident.
- Send phone-sized images with `srcset` and `sizes`.

## Check

`node <this skill>/scripts/shots.mjs <url or file> --out <folder>` takes full-page screenshots at 375, 768, 1024, 1440 and 1920 and reports sideways overflow, small touch targets, small field text and phone length. It needs Chrome or Edge; otherwise use whatever browser tool you have at the same widths.

Look at **every** width, not only the ends, and at the phone screen by screen (`--fold` captures just the first screen). Then:

1. Does each cell of the width plan look like what it says?
2. **Test**: cover the desktop version. Would the phone and the tablet each pass as designed for that device?
3. On the phone, do the main task from start to finish by tapping. Count the screens scrolled before acting.
4. Is the signature still there at every width?
5. At 320px and with text enlarged to 200%, does everything still fit and work?
