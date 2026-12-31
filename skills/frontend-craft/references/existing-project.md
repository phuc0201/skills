# Packaging an existing style

Goal: a `DESIGN.md` that describes how the project **already** looks, so new screens match. Describe, do not improve.

1. **Measure.** Note which lint and test failures exist already. `node <this skill>/scripts/check.mjs --root <project> --inventory` counts the colors, radii, shadows and fonts in use. Read the token sources too: CSS variables, Tailwind theme, component library theme.
2. **Look.** Run the app and screenshot two or three main screens. Counts say what is common; the screens say what matters. If it cannot run, read the main pages' code and say so.
3. **Separate style from drift.** The style is what recurs across files on main screens. Drift is the one-off: a ninth radius, a single odd shadow, demo leftovers. When two values compete for one role, take the one on the more important screens.
4. **Read the code pattern**: folders, naming (new names are English even when old ones are not, see [architecture.md](architecture.md#names)), data fetching, state, how styles are written. Open two recent, typical features and describe what they do.
5. **Write `DESIGN.md`** from [../assets/DESIGN.template.md](../assets/DESIGN.template.md):
   - values from the style go in the approved lists, including stock palette names (`"palette": ["gray"]`) if the project uses them
   - drift goes under "Known drift" with file names, and stays out of the approved lists
   - list as `tokenFiles` only files that really define tokens; an empty list is valid
   - a font that lacks one of the project's languages, or a pair that fails contrast, is reported to the user and listed under "Known drift"
6. **Show the user a short summary**: the style in three or four lines, the drift, and anything harming users such as contrast. Then carry on with the request.

New code follows the approved lists. Drift is cleaned up only when the user asks.
