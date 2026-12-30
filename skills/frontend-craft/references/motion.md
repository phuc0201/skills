# Motion

Motion is part of the direction, chosen as deliberately as color. Its **level** says how much of the experience it carries.

| Level | What moves | Suits |
| --- | --- | --- |
| **Still** | State changes only, near instant | Urgent help, dense tools used all day, public services, grief and crisis |
| **Functional** | Plus what explains a change: where a panel came from, what was added, what is loading | Most apps, admin, checkout, booking, health, finance, docs |
| **Expressive** | Plus one or two moments drawn from the subject, and a first screen that arrives with care | Brands, food, fashion, travel, products people browse for pleasure, education |
| **Immersive** | Motion tells the story: scenes tied to scroll, 3D, sequences | Launches, portfolios, exhibitions, games, campaigns, where the visit itself is the point |

## Choose the level

Start from the interface type, then let these move it:

- **State of mind**: hurried, anxious or grieving lowers it; curious or craving allows more ([direction.md](direction.md)).
- **How often**: seen once, it may take its time; seen fifty times a day, it must be nearly invisible.
- **Subject**: something that moves, transforms or is made by hand (a drink poured, cloth, a machine, a journey) earns more than something people read or compare.
- **Device and connection**: mostly mid-range phones on mobile data lowers it one level, or gives the phone a lighter version.
- **Upkeep**: immersive work needs someone to maintain it and real assets. Say so when proposing it.

One product can hold two levels: an expressive store front with a functional checkout. Recommend one level per area with its reason, and name the level just above or below as the alternative. The three directions may differ in level within what suits the users.

## Design the moments

List each moment before coding: **what triggers it, what it tells the user, what moves, how long.** Remove a moment whose second answer is "nothing". For expressive and immersive, one is the **signature moment**: it comes from the subject (steam rising, a stamp landing, a seed packet opening), gets most of the effort, and the rest stays quiet around it.

- **Timing**: about 100ms for a toggle or press, 200 to 300ms for a panel or dialog, up to 500ms for a large move. Beyond that only for a signature moment the user is not waiting on. Leaving is faster than arriving.
- **Easing**: slow down when arriving, speed up when leaving; linear only for constant things such as progress. A spring suits things the user drags or throws. Bounce suits playful subjects only.
- **Continuity**: when an item becomes the next screen (photo to detail, card to dialog), carry it across instead of cutting.
- **Order**: what matters most arrives first. Stagger a small group by 30 to 60ms, and keep the whole entrance under half a second.
- Put durations and easings in the tokens, so everything moves with one character.

## Rules that hold at every level

- **Content is there without the motion.** Text and the main action are visible at once; if the script fails or never runs, nothing stays hidden.
- **The user keeps control**: scrolling follows the finger, a motion can be interrupted, input works during it. Anything that moves by itself for over 5 seconds can be paused.
- **`prefers-reduced-motion`**: replace travel, zoom and parallax with a short fade or an instant change, and keep the information they carried.
- Nothing flashes more than three times a second.
- **Smooth on a mid-range phone**: animate `transform` and `opacity`; anything that resizes layout or blurs large areas gets tested. Load heavy engines only on the page that uses them, after the content.

## Tools

Take the first that can do the job:

1. **CSS**: transitions, `@starting-style`, keyframes, `linear()` springs. Enough for still and functional.
2. **The browser**: View Transitions for continuity between states and pages, scroll-driven animations (`animation-timeline`) for scroll progress. Both are recent in some browsers, so guard with `@supports` or a feature check, and the page must work without them.
3. **A library** when you need springs with gestures, elements leaving or changing place in a list, timelines, or pinned scroll scenes: see [libraries.md](libraries.md).

## Check

- Watch each moment on the real page at phone and desktop width, then ten times in a row. Does it still help, or are you waiting for it?
- Run `scripts/shots.mjs` with `--reduced-motion`: every section is complete.
- Test the page with JavaScript blocked or slowed: nothing important is missing or invisible.
- Is the level the one the user approved?

Sources for the timings: [NN/g on duration](https://www.nngroup.com/articles/animation-duration/), [NN/g on purpose](https://www.nngroup.com/articles/animation-purpose-ux/).
