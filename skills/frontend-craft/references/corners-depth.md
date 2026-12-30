# Corners and depth

Both are signals. Corners say what kind of object this is; depth says what sits above what. Offer them to the user as choices, show them in the preview, and record the exact values in `DESIGN.md`.

## Corners

| Choice | Typical values | Reads as | Suits, for example |
| --- | --- | --- | --- |
| Square | 0 | Exact, editorial, architectural | Print-like, industrial, luxury, dense data |
| Slight | 2 to 4px | Precise but not harsh | Work tools, finance, documents |
| Soft | 8 to 12px | Approachable | Consumer apps, services, learning |
| Full | pill, circle | Playful, tappable, physical | Children, food, social, chips and avatars |

- **Scale with size.** Fluent and similar systems give small controls small radii and large surfaces larger ones. One radius on everything erases the difference between a button and a page section.
- **Nested corners**: inner radius = outer radius minus the padding between them, never less than 0.
- **An edge that touches something stays square**: a panel on the screen edge, joined buttons, a sheet's bottom.
- Two or three values, plus `full` for avatars and chips, cover a product.

## Depth

| Choice | How layers separate | Suits, for example |
| --- | --- | --- |
| Flat | Space and alignment alone | Editorial, brand pages, strong photography |
| Outlined | 1px lines | Tables, tools, documents |
| Tonal | Steps of background color | Dashboards, dark interfaces, calm products |
| Shadowed | Cast shadow | Draggable or floating objects, tactile and consumer products |

- **Shadow means "above the page and movable or temporary"**: menus, dialogs, a dragged item. In a shadowed direction, resting cards may have one low level. In the other three, a menu or dialog may still take one shadow: list it.
- Use two or three levels, wider and softer as they rise. Tint the shadow with the background's hue; plain black turns muddy on color.
- **One separator per edge.** A card with a border, a shadow and its own background says the same thing three times.
- Before boxing content, try space, then a line, then a tone, then a box.

A project may lean hard on rounding or shadow when that is the idea: a toy shop, a tactile music app. Then commit to it and keep the rest quiet.
