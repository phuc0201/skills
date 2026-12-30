# Skills

Personal agent skills.

| Skill | What it does |
| --- | --- |
| [frontend-craft](skills/frontend-craft/SKILL.md) | Designs and builds frontend that fits its project. Shows three design directions to choose from before coding, records the choice in `DESIGN.md`, and checks the code against it. For existing projects, it can package the current style so new screens match. |

## Install

```bash
npx skills add phuc0201/skills -g
```

The checker in `frontend-craft` needs Node.js 18 or newer and has no other dependencies.

## Development

```bash
node --test skills/frontend-craft/scripts/check.test.mjs
```
