# Design

<!-- Agents: read this before any UI work and follow it. Change approved values only when the user approves. -->

## Direction

**Idea**: <one sentence linking the project to the look>
**Users**: <who, where, in what state of mind>
**Signature**: <the one memorable element>
**Origin**: <chosen by the user on YYYY-MM-DD | packaged from the existing project on YYYY-MM-DD>

## Choices

| Part | Choice | Why |
| --- | --- | --- |
| Energy | <quiet, warm or vivid> | |
| Layout | <the approved section order, grid and content width> | |
| Composition | <the centerpiece and what it does; for each section its build and ground> | |
| Type | | |
| Palette | <role: value, for each color, and proportions> | |
| Corners | <square, slight, soft or full; where each radius is used> | |
| Depth | <flat, outlined, tonal or shadowed; where each shadow is used> | |
| Imagery | <treatment; then the shot list: section, what the photo shows, file, real or stand-in> | |
| Widths | <what each main section becomes on phone, tablet and desktop> | |
| Motion | <still, functional, expressive or immersive, per area; each moment: trigger, what it tells, duration> | |

## Code

<!-- In template mode, write only how the files are divided. -->

**Tier**: <small, medium or large, and the growth it allows for>
**Libraries**: <UI parts, motion, charts; what each is for, or "none">
**Pattern**: <where a new page, component and request go; how styles are written>
**Names**: all code names are in English. <business term: English name, for each>

## References

- <link>: <principle taken>

## Known drift

- <file>: <what differs from the above; leave until the user asks>

## Checker values

Read by `frontend-craft/scripts/check.mjs`. Paths are relative to this file's project root.

- `radii`: every allowed radius. 0 is always allowed; `full` covers pills and circles.
- `shadows`: exact values, or class names such as `shadow-sm`. Empty means none.
- `colors`, `palette`: literal colors and stock palette names (`gray`, `red-600`) allowed outside token files.
- `contrast`: each text and background pair, as opaque hex. `min` is 4.5 unless the text is large (3).
- `allowedNames`: code names that are not English on purpose, such as `banhChung`.
- `featureRoot`: folder of features, for medium and large tiers. Remove it otherwise.

```json craft
{
  "languages": ["vi"],
  "tokenFiles": ["src/styles/tokens.css"],
  "fonts": ["Font Name"],
  "corners": "slight",
  "radii": ["4px"],
  "depth": "outlined",
  "shadows": [],
  "colors": [],
  "palette": [],
  "contrast": [{ "use": "body text", "fg": "#000000", "bg": "#ffffff", "min": 4.5 }],
  "allowedNames": [],
  "featureRoot": "src/features",
  "maxLines": 250
}
```
