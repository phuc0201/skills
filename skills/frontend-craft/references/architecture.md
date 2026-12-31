# Code architecture

## Existing project

Follow its pattern, even if you would choose another. Find the closest existing feature and place your files the way it does. If the pattern is what hurts, say so and propose the change separately.

## New project: choose a tier

Decide by size now **and** the growth the user described. When torn between two, take the smaller and keep its boundaries clean, so moving up means moving folders and not rewriting.

| Tier | When | Shape |
| --- | --- | --- |
| Small | A few pages, little state, one developer | By page, plus shared components |
| Medium | Several features with their own data, expected to grow | By feature |
| Large | Many features or several teams | By feature, with enforced boundaries |

**Small**

```
src/
  pages/<page>/      the page and the sections only it uses
  components/        used by two or more pages
  lib/               helpers, API client
  styles/            tokens, global
```

**Medium**

```
src/
  app/ or pages/     routing and layout; composes features, holds little logic
  features/<name>/   components, data access, state, types; index exports its public part
  components/ui/     generic pieces that know nothing of the business
  lib/  styles/
```

**Large**: medium, plus a lint rule that features import each other only through `index`, shared code in packages when several apps need it, and a named owner per feature. Set `featureRoot` in `DESIGN.md` for medium and large; the checker then watches these imports.

These are shapes, not names. **Use the framework's own conventions**: the `app/` router and server components in Next, `pages/` and composables in Nuxt, `routes/` and `$lib` in SvelteKit, standalone components and services in Angular, `lib/features/` in Flutter. For plain HTML: separate CSS and JS files, split by section once they grow.

## Names

**English everywhere in code**, also when the product, the user and the conversation are in Vietnamese or another language: folders, files, components, functions, variables, types, CSS classes, tokens, asset files, translation keys. This holds in template mode too.

| Not | But |
| --- | --- |
| `features/gio-hang/`, `GioHang.tsx` | `features/cart/`, `Cart.tsx` |
| `trang-chu.css`, `.nut-chinh` | `home.css`, `.button-main` |
| `--mau-men-ngoc` | `--color-accent` over `--celadon-600` |
| `donHang`, `layDanhSach()` | `order`, `listOrders()` |

- Before creating folders, write a short **glossary** of the business terms, one English word for each ("đơn hàng" is `order`, "phiếu nhập" is `goodsReceipt`), and put it under Code in `DESIGN.md`. The same thing then has one name everywhere. A term with no fair translation (`banhChung`, `aoDai`) stays, without accents; list it in `allowedNames`.
- **Public URLs are content**, so they may be in the user's language for search and sharing (`/gio-hang`). Where the framework makes the URL from the folder, keep the folder English and map the address with its rewrites, route aliases or localised routing. With plain HTML files and no server, use English file names.
- Name by role, not by look or place: `PriceSummary`, not `BlueBox` or `RightColumn`. Components are nouns, functions verbs, booleans read as yes or no (`isOpen`).
- Follow the project's letter case; in a new one, the framework's.
- **An existing project already named in another language**: new folders and names are English. Leave the old ones, mention it once, and rename only if asked.

The checker reports accented names and common Vietnamese words in new code. It knows only some words, so read your own file list once before finishing.

## Splitting code

Split by **reason to change**:

- **A page composes**: it reads as a list of its sections.
- **A component does one job** you can name without "and". Extract when a part has its own state, repeats with the same meaning, or hides the structure of its parent.
- **Data access sits apart from display**: requests and mapping in the feature's data file or hook, so a changed API touches one place.
- **Content sits apart from markup** when it is a list or gets translated. Several languages means message files from day one.
- **Tokens sit in one place.** Components use token names.
- **Share on the second real use** with the same meaning. Two things that look alike but change for different reasons stay apart.

Splitting too far also hurts: a 15-line component used once, props passed through four layers, a folder for every file. Someone new should find where to change a thing from the file names alone.

## State and dependencies

- Keep state in the closest place that works: component, then URL (filters, tabs, page), then feature, then global. Server data belongs to the framework's loader or a query library, not copied into a global store.
- Add a library when it saves more than it costs, and say why. Check what the project already has first. For UI and motion, see [libraries.md](libraries.md).
