# Skills

Personal agent skills.

| Skill | What it does |
| --- | --- |
| [frontend-craft](skills/frontend-craft/SKILL.md) | Designs and builds frontend that fits its project, on every screen size. Interviews you when the request is vague, agrees the layout in a gray wireframe first, then shows three design directions to choose from before coding, recommends the level of motion and the UI libraries that suit it, measures whether the result looks templated, records the choice in `DESIGN.md`, and checks the code against it, English names included. For existing projects, it can package the current style so new screens match. |

## Install

```bash
npx skills add phuc0201/skills -g
```

The scripts in `frontend-craft` need Node.js 18 or newer (22 for the screenshot tool, which also uses your installed Chrome or Edge) and have no other dependencies.

## Development

```bash
node --test skills/frontend-craft/scripts/*.test.mjs
```
