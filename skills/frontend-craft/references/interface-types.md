# Interface types

Read the section for the screen at hand. One product often has several: a store has marketing, commerce and data-heavy screens that share tokens and differ in density.

## Marketing (landing, company, campaign)

- One message on the first screen, shown with the subject itself: the product, the place, the result, a working piece of it.
- Order the sections by the questions this buyer asks. Give each a different shape because its content differs, and a different ground (color, image, scale), so the page has rhythm. How loud the peaks are depends on the visitor's state ([direction.md](direction.md)).
- **Imagery carries the feeling, so spend the most effort there.** Show real photos, cropped large ([photos.md](photos.md) finds them when the user has none). Where drawing suits the idea better, draw the product itself, big and specific: this vegetable with its real leaf shape and several tones, this box open with its contents. A row of small schematic icons does not count.
- Let people play with the product where it helps them decide: pick a season, a size, a plan, and see the picture change.
- Highest freedom in layout and type. Fast first load: sized images, few font files.
- Proof must be real. Without real proof, show the thing itself in detail.

## Data-heavy app (dashboard, admin, internal tool)

- Used for hours by people who know it. Density, stable positions and speed beat charm. Personality lives in type, spacing and one accent.
- Start from the decision the screen supports, then show what that decision needs. Four equal number cards above a chart is a template, not an answer.
- Tables do the work: sticky header, right-aligned numbers, visible sort and filter, row actions, bulk selection, and designed empty, loading and error states.
- Status color is the loudest thing on screen, so keep the rest near neutral.
- Forms: labels above fields, errors beside the field, entered data never lost.

## Commerce (store, booking, marketplace)

- The product photo is the interface ([photos.md](photos.md) finds stand-ins). Neutral surroundings, consistent image ratios.
- Price, availability, delivery and returns are visible before the decision. Totals never surprise.
- Listing: filters that match how people really choose. Detail: options, then price, then action, reachable by thumb. Checkout: the fewest fields, guest allowed.
- Match local habits. In Vietnam: cash on delivery, bank QR, e-wallets, Zalo contact, province and ward address fields.

## Reading (blog, docs, news, courses)

- Type is the design: measure, line height, heading rhythm, figures and captions.
- Navigation answers "where am I" and "what is next", then gets out of the way.
- Style everything an editor can produce: long titles, tables, code, quotes, embeds, missing images.

## Mobile (native, or web used mainly on phones)

- One main action per screen, within reach of the thumb. Targets at least 44pt on iOS and 48dp on Android. For the web, [responsive.md](responsive.md) has the rest.
- Follow the platform for navigation, back, sheets and text scaling. Express the brand in color, type and content.
- Design for a poor connection, an open keyboard, safe areas and one hand.

## Something else (game, kiosk, TV, car, map, editor)

State viewing distance, input method, session length and the cost of a mistake. Derive size, density and feedback from those four.
