---
name: frontend-craft
description: Design and build frontend that fits its project, in both look and code structure. Use when creating, restyling or extending any user interface (page, component, dashboard, store, app screen), choosing its style, colors or fonts, or organising frontend code, in any framework.
---

# Frontend Craft

Every visual and structural choice traces to **this project**: its users, its idea, its language, its growth. A choice you would make for any project is an **AI tell**; replace it.

Talk to the user in their language. Explain design terms by what they would see.

## 1. Pick the path

Read the request, the repo, and `DESIGN.md` at the project root.

| Situation | Path |
| --- | --- |
| `DESIGN.md` exists and the request fits it | Step 5, following it |
| Existing project, no `DESIGN.md` | Ask the style question below |
| New project, or the user asks for a redesign | Step 2 |

**The style question**, asked once per existing project: *"Do you want to keep the current design style? If yes, I'll package it into `DESIGN.md` so every later screen follows it."* Recommend yes for new features and fixes. When the request itself is to restyle or redesign, that already answers it: go to step 2 and keep the brand (logo, brand color, name).

- **Yes**: follow [references/existing-project.md](references/existing-project.md) to package the style, then step 5.
- **No**: step 2.

**When the user cannot reply** (automated or background run): take your own recommendation at every question and at the approval stop, keep the preview for them, and say in the report what you decided for them.

## 2. Ask one round

One message, five questions at most, each with your recommended answer so "ok" is a full reply. Skip whatever the request or repo already answers.

1. **Goal and users**: what the product does, who uses it, where and in what state of mind.
2. **Languages** shown on screen. Recommend from the market and the user's own language.
3. **Feeling**: offer three concrete ones drawn from this project.
4. **What exists**: logo, brand colors, photos, designs they like (screenshots, links, Figma).
5. **Stack, size and growth**: recommend a stack if there is none. Ask what may be added in the next year (more features, languages, developers, a mobile app), because that sets the architecture.

## 3. Find references and form directions

1. Find 3 to 5 references with [references/finding-references.md](references/finding-references.md). The user's own references outrank yours.
2. Read [references/direction.md](references/direction.md), plus [color](references/color.md), [typography](references/typography.md) and [corners and depth](references/corners-depth.md), and the section for this kind of screen in [interface types](references/interface-types.md).
3. Form **three directions** that a stranger could tell apart in grayscale: different layout and type, not one layout recolored.
4. Choose the architecture tier with [references/architecture.md](references/architecture.md).

## 4. Preview, then stop for approval

People choose by seeing. Copy [assets/preview/](assets/preview/) to `.design-preview/` in the project, add that folder to `.gitignore`, and fill it: `index.html` shows `a.html`, `b.html` and `c.html` side by side, all drawing the **same real screen with the same real content**. Look at each one yourself and fix what is broken before showing it.

Send the user:

- the path to `index.html`, plus screenshots if you can take them
- for each direction, one line each on: the idea and why it fits, palette, fonts, corners, depth
- the references with links and what you took from each
- the architecture tier and why
- your recommendation

Tell them they can mix ("A with B's colors") and change corners or depth on their own. **Then stop. Production code starts after they choose.**

- They cannot decide: ask what they like and dislike in each, and build one merged version.
- They say "you choose": take your recommendation.

Once chosen, write `DESIGN.md` from [assets/DESIGN.template.md](assets/DESIGN.template.md), its prose in the user's language, and delete `.design-preview/` unless the user has yet to see it.

## 5. Build

1. Put the tokens in place first: colors, type scale, radii, shadows, spacing, in the form the stack uses. Component libraries get themed through their own theme API from the same tokens, so none of their stock look remains.
2. Lay out files by the tier in `DESIGN.md`, or by the existing project's own pattern. Read [references/architecture.md](references/architecture.md) before creating the first file.
3. Build every state the screen can reach: loading, empty, error, long text, narrow screen, keyboard focus. Trigger each one and look at it.
4. Facts only the owner knows (fees, delivery times, policies, contact details) stay visibly marked, in the user's language, in one content file. List them in the report as things to fill in before launch.

In an existing project, change only what the request covers. Report other problems you notice instead of fixing them.

## 6. Verify

Done means all three hold:

1. **The checker has no errors.** `node <this skill>/scripts/check.mjs --root <project>` checks lines changed since the last commit (`--help` for other scopes). Fix errors in the code. `DESIGN.md` changes only when the user approves a new choice. Judge each warning: split a file because it has two responsibilities, not to reach a line count. For stacks it cannot scan (Flutter, native), check the same rules by reading.
2. **You have looked at it.** Take screenshots at 375px and 1440px and go through the critique in [references/direction.md](references/direction.md). With no browser available, say plainly that the result has not been checked by eye.
3. **The project's own build, lint and tests pass**, or fail only where they failed before you started.

Report what was built, what was checked, and any warnings you left and why.
