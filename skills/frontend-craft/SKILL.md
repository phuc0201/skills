---
name: frontend-craft
description: Design and build frontend that fits its project, in both look and code structure. Use when creating, restyling or extending any user interface (page, component, dashboard, store, app screen), choosing its style, colors, fonts, animation or UI library, or organising frontend code, in any framework.
---

# Frontend Craft

Every visual and structural choice traces to **this project**: its users, its idea, its language, its growth. A choice you would make for any project is an **AI tell**; replace it.

Talk to the user in their language. Explain design terms by what they would see.

## 1. Pick the path

Read the request, the repo, and `DESIGN.md` at the project root.

| Situation | Path |
| --- | --- |
| `DESIGN.md` exists and the request fits it | Step 2 for the first four rows, then step 5, following it |
| Existing project, no `DESIGN.md` | Ask the style question below |
| New project, or the user asks for a redesign | Step 2 |

**Template mode**: when the user wants a template, a mockup or the design alone, build plain HTML, CSS and JS that opens by double click, and leave out everything about stack and architecture (the stack, the tier, `references/architecture.md`, `references/libraries.md`); motion is built with CSS and plain JS. Every other step applies.

**The style question**, asked once per existing project: *"Do you want to keep the current design style? If yes, I'll package it into `DESIGN.md` so every later screen follows it."* Recommend yes for new features and fixes. When the request itself is to restyle or redesign, that already answers it: go to step 2 and keep the brand (logo, brand color, name).

- **Yes**: follow [references/existing-project.md](references/existing-project.md) to package the style, then step 2 for the first four rows, then step 5.
- **No**: step 2.

**When the user cannot reply** (automated or background run): write the brief from your own recommendations, take them at the approval stop too, keep the preview for them, and say in the report what you decided for them.

## 2. Get a clear brief

Fill this brief from the request, the conversation so far, the repo and the user's existing site or files.

| Row | Clear when you can state |
| --- | --- |
| Purpose | what the product does and the one thing this screen must achieve |
| Users | who, where, on what device, in what state of mind |
| Main task | the steps from arriving to done, and the doubt that would stop them |
| Content | what must appear, and which text, photos, prices and proof are real |
| Languages | those shown on screen |
| Feeling | one concrete feeling, and what it must not look like |
| Brand | logo, colors, designs they like, or that there are none |
| Stack and growth | the stack, and what may be added in the next year (not in template mode) |

A row is clear when the user said it or a file shows it. A row you can only fill with what is typical for the industry is **open**.

- **Every row clear** (a detailed request, a spec, or the user was already interviewed): restate the brief in a few lines and go on. Do not ask again what they answered.
- **One or two open, and they hang on nothing else**: ask them in one message, each with a recommended answer.
- **More open**: interview the user with [references/clarify.md](references/clarify.md) until none is, and get the brief confirmed.

For a small change to an existing screen, only the rows it touches count.

## 3. Reason, then form directions

1. Read [references/principles.md](references/principles.md) and [references/direction.md](references/direction.md), and write the **design reasoning** from the brief: the answers under "Reason from the project", what this audience loves about the subject, their main doubt, and the 1st, 2nd and 3rd thing the first screen must make them see. This comes before looking at any other site.
2. Test that reasoning against 3 to 5 references with [references/finding-references.md](references/finding-references.md). The user's own references outrank yours.
3. Read [color](references/color.md), [typography](references/typography.md) and [corners and depth](references/corners-depth.md), and the section for this kind of screen in [interface types](references/interface-types.md).
4. Form **three directions** that a stranger could tell apart in grayscale: different layout and type, and a different leading hue drawn from a different real thing ([color](references/color.md)). Set the energy from the state users arrive in. Each direction names the two or three principles it leans on and what it gives up.
5. Read [responsive](references/responsive.md) and write the **width plan**: what each section becomes on phone, tablet and desktop.
6. Choose the **motion level** with [motion](references/motion.md) and name the moments, above all the signature one.
7. Unless in template mode, choose the architecture tier with [references/architecture.md](references/architecture.md), and the UI and motion libraries with [references/libraries.md](references/libraries.md).

## 4. Preview, then stop for approval

People choose by seeing. When the subject is a real thing, place or person and there are no photos, get real ones with [references/photos.md](references/photos.md). Copy [assets/preview/](assets/preview/) to `.design-preview/` in the project, add that folder to `.gitignore`, and fill it: `index.html` shows `a.html`, `b.html` and `c.html` side by side, all drawing the **same real screen with the same real content**. Each direction has its phone layout designed too, since many users will only see that one, and its main motion working, since motion cannot be judged from a description. Look at each one yourself at 375px and 1440px and fix what is broken before showing it.

Send the user:

- the path to `index.html`, plus screenshots if you can take them
- for each direction, one line each on: the idea and why it works for these users, what it gives up, energy, palette, fonts, corners, depth, motion level and its main moment
- the references with links and what you took from each
- the architecture tier, the UI library and the motion library or "CSS is enough", each with why (not in template mode)
- your recommendation

Tell them they can mix ("A with B's colors") and change corners, depth or motion level on their own. **Then stop. Production code starts after they choose.**

- They cannot decide: ask what they like and dislike in each, and build one merged version.
- They say "you choose": take your recommendation.

Once chosen, write `DESIGN.md` from [assets/DESIGN.template.md](assets/DESIGN.template.md), its prose in the user's language, and delete `.design-preview/` once the user has seen it.

## 5. Build

1. Put the tokens in place first: colors, type scale, radii, shadows, spacing, durations and easings, in the form the stack uses. Component libraries get themed through their own theme API from the same tokens, so none of their stock look remains ([references/libraries.md](references/libraries.md)).
2. Lay out files by the tier in `DESIGN.md`, or by the existing project's own pattern, after reading [references/architecture.md](references/architecture.md). In template mode: `index.html`, CSS split into tokens, base and sections, JS split by behavior, sample data in its own file.
3. Build every state the screen can reach: loading, empty, error, long text, keyboard focus. Trigger each one and look at it.
4. Build each section at every width in the width plan before starting the next, from the phone up. Add motion once the still page is right, moment by moment from the approved list.
5. Facts only the owner knows (fees, delivery times, policies, contact details): when the user asked for it on the page, use a plausible sample value and list it as unconfirmed; otherwise leave the item out when the page works without it, and list it in the report to add before launch. Where the layout needs it, such as a phone number, put a short plain placeholder that looks like the real thing's shape, such as `0900 000 000`, and list that too. The design should be reviewable as if finished.

In an existing project, change only what the request covers. Report other problems you notice instead of fixing them.

## 6. Verify

Done means all three hold:

1. **The checker has no errors.** `node <this skill>/scripts/check.mjs --root <project>` checks lines changed since the last commit (`--help` for other scopes). Fix errors in the code. `DESIGN.md` changes only when the user approves a new choice. Judge each warning: split a file because it has two responsibilities, not to reach a line count. For stacks it cannot scan (Flutter, native), check the same rules by reading.
2. **You have looked at it.** Take screenshots at 375, 768, 1024, 1440 and 1920px with `node <this skill>/scripts/shots.mjs <url or file> --out <folder>`, look at every one, and go through the critique in [references/direction.md](references/direction.md) and the checks in [references/responsive.md](references/responsive.md) and [references/motion.md](references/motion.md). With no browser available, say plainly that the result has not been checked by eye.
3. **The project's own build, lint and tests pass**, or fail only where they failed before you started.

Report what was built, what was checked, and any warnings you left and why.
