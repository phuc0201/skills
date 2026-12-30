# UI and motion libraries

For work in a library or framework. A good library brings behavior that is hard to get right (focus, keyboard, screen readers, positioning, dates, long lists), so the effort goes into the design. It does not bring the design: that comes from the tokens.

## Choose

1. **Existing project**: use what it has. Propose another only when it cannot do what is asked, and never add a second library that does the same job.
2. **List what the screens need**: dialog, combobox, date picker, data table, chart, carousel, drag. A landing page with a menu and an accordion needs no component library; native `<dialog>`, `<details>` and `popover` may do.
3. **Match the kind to the project**:

| Kind | Take it when | Cost |
| --- | --- | --- |
| **Unstyled parts** (behavior only) | The look matters: brand sites, stores, products with their own character | You style everything |
| **Copied components** (code lands in the repo) | A custom look with a quick start; the default for most new products | You own and update the code. The stock look is widely recognised, so restyle it |
| **Styled suite** | Admin and internal tools with many forms and tables, small team, short time | Its look shows through; deep changes are slow |

4. **Check before proposing**: `npm view <package> version license time.modified deprecated`, and support for the project's framework version. This list ages; the registry does not.

| Stack | Unstyled parts | Copied components | Styled suite |
| --- | --- | --- | --- |
| React, Next | Base UI, React Aria Components, Radix | shadcn/ui (on Base UI by default) | Mantine, MUI, Ant Design |
| Vue, Nuxt | Reka UI | shadcn-vue | Nuxt UI, Vuetify, Element Plus, Naive UI |
| Svelte | Bits UI, Melt | shadcn-svelte | |
| Angular | Angular CDK and Angular Aria | spartan/ui | Angular Material |
| Solid | Kobalte, Ark UI | | |
| Any, or plain HTML | Native elements | | Web Awesome, daisyUI (CSS only) |

Single jobs: tables TanStack Table; charts Recharts or visx (React), ECharts (any); carousel Embla; toast Sonner (React); command menu cmdk (React).

**Motion**, by the level in [motion.md](motion.md):

| Level | Take |
| --- | --- |
| Still, functional | CSS. AutoAnimate for lists that reorder. In a component library, its own enter and exit states |
| Expressive | Motion (React, plain JS; `motion-v` for Vue), or Svelte's built-in transitions |
| Immersive | GSAP with ScrollTrigger for timelines and pinned scenes; Rive or dotLottie for drawn animation that reacts; Three.js (React Three Fiber) only when the subject is worth seeing in 3D |

One motion library per project. Smooth-scroll libraries such as Lenis only at the immersive level, off on touch and with reduced motion.

**Licences worth knowing** (seen December 2026): PrimeVue 5 and PrimeNG 22 onward need a licence key, free only for small organisations and individuals. GSAP is free for commercial sites but has its own licence, which excludes tools that compete with Webflow's animation builder. Tell the user before choosing either.

## Propose

Give one recommendation, not a catalogue: the library for parts, the one for motion or "CSS is enough", what each will be used for on these screens, its licence, what it costs (size, upkeep, lock-in), and one alternative with when to prefer it. Install after the user approves the direction.

## Make it yours

- Map the approved tokens onto the library's theme before building the first screen: color roles, radii, shadows, type, spacing, durations. Replace its default font, gray scale, radius, focus ring and icon set where the direction differs.
- Restyle what people recognise first: button, input, card, dialog, tabs.
- Ready-made animated blocks (Aceternity, Magic UI and similar) are familiar to everyone. Borrow a technique for the signature moment and rebuild it around the subject.
- Wrap a library part in the project's own component when it is used in more than one place, so replacing it touches one file.
- **Test**: put a screenshot beside the library's own demo page. If a developer could name the library, theming is unfinished.
