# UX: flows, navigation and states

How the thing works, decided before how it looks. [principles.md](principles.md) says why designs work; this file says what to choose. Items without a link are professional practice, to be overruled by what this project's users really do.

## Flows

- Start from the job in the user's words ("reorder last month's stock"), not from the data model. A screen per database table is the usual sign of designing from the inside.
- Write the shortest honest path, then for each step: what they know already, what they must decide, what can fail, how they get back. Remove steps the system can answer (defaults, last choice, location if they allow it).
- **Ask late.** Let people browse, configure and see the price before an account. Ask for a permission at the moment it is needed, with the reason.
- **Entry points**: people land in the middle from search, an ad or a shared link. Every page says where it is and what to do next.
- **After success** is a step too: confirm what happened, say what comes next and when, and offer the next likely action.

## Navigation

| Situation | Use |
| --- | --- |
| Website with 3 or more links, phone | Menu button (hamburger) in a one-row header, opening a panel |
| App with 2 to 5 equal areas, phone | Bottom bar with labels |
| Up to about 7 areas, desktop site | Top bar, visible links |
| Many areas, a tool used daily | Side bar, grouped, collapsible |
| Depth of three levels or more | Breadcrumbs as well |
| Peer views of the same object | Tabs, whose names fit on one line |
| Long single page | Short in-page links |

- On **desktop**, show the links: hidden navigation is used less ([NN/g](https://www.nngroup.com/articles/hamburger-menus/)). On a **phone**, space is worth more: links go behind the menu button, and to make up for it the one most important action stays in the header and key destinations are also linked from the page itself.
- Name destinations by what is found there. "Solutions" and "Explore" say nothing.
- Mark the current place by more than color. Back returns to the same scroll position, filters and input.
- Filters, tabs, search and page number live in the URL, so a view can be shared and reloaded.

## Where to put more

| Need | Use | Avoid |
| --- | --- | --- |
| A little more on this item | Expand in place | Dialog |
| Detail while keeping the list | Side panel; full screen on phones | New page and back, again and again |
| A short decision that blocks | Dialog | Dialog on top of a dialog |
| A long form, or something to share or return to | Its own page | Dialog with scrolling |
| A few actions on one item | Menu, with the main action outside it | Seven icons in a row |
| A hint that helps everyone | Text on the page | Tooltip, which touch cannot reach |

Dialogs interrupt, so keep them for what truly needs an answer now ([NN/g](https://www.nngroup.com/articles/modal-nonmodal-dialog/)). Show the common options first and the rare ones on request; two levels are enough ([progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/)).

## Every state

Decide these for each area that holds data or takes input. The happy state is usually the rarest.

| State | Shows |
| --- | --- |
| First use, empty | What will be here, why it helps, the one action that fills it ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)) |
| No results | What was searched, how to loosen it, a way to clear filters |
| Loading | Nothing under about 1s; then a skeleton in the final shape for a page, a spinner for a small part, progress past 10s. Old data stays visible while refreshing |
| Partial | What arrived, and what is missing with a retry |
| Error | What happened, whether their data is safe, what to do now |
| Offline or slow | Last known data with its time; actions queued or clearly off |
| No permission | What it is and who can give access |
| Too much | 3 items and 3,000 items, a 60-character name, a missing photo, a price of nine digits |
| Done | Confirmation close to where they acted |

## Feedback and mistakes

- Make mistakes hard first: sensible defaults, the right control, limits stated before typing ([NN/g](https://www.nngroup.com/articles/user-mistakes/)).
- **Undo beats "Are you sure?"** for what can be reversed. Confirm only what is costly and final; name the thing and the result, and label the button with the verb: "Xóa 3 đơn hàng", not "OK" ([NN/g](https://www.nngroup.com/articles/confirmation-dialog/)).
- A disabled button explains nothing. Leave it active and say on press what is missing, or write the reason beside it.
- A toast is for minor news. An error or anything they must act on stays on the page until dealt with.
- Update at once when success is nearly certain, and roll back visibly when it fails. Never for payment.
- Prevent double submission; keep what was typed through errors, reloads and sign-in.

## Forms

- One column, in the order people think of it, grouped under short headings. Easy questions first.
- Control by number of options: 2 to 5 visible as radios or segments, 6 to 15 in a select, more in a searchable list. Yes or no is a checkbox; a switch takes effect at once. Dates known by heart are typed; dates chosen by weekday get a calendar.
- Field width hints at the length of the answer. A placeholder is an example, never the label.
- Accept phone numbers, cards and codes with spaces, and clean them yourself. Allow paste and password managers.
- A long form: steps with names and a count, a review before sending, and saving along the way ([GOV.UK patterns](https://design-system.service.gov.uk/patterns/)).

## Search, lists and filters

- Search tolerates missing Vietnamese accents ("gio hang" finds "giỏ hàng"), typing errors and word order, and keeps the query in the box.
- Filters use the words people choose by, show the number of results, and can be cleared one at a time. On phones they open in a sheet whose button says "Xem 24 kết quả".
- Default sort matches the task: newest for news, most urgent for work, relevance for search. Say which it is.
- Pages or "load more" where people must find a thing again or reach the footer; endless scroll only for idle browsing.
- Bulk selection shows how many are chosen and what will happen to them.

## Persuading honestly

- Price, total cost, delivery time and the way out are stated before commitment.
- No false countdowns, invented scarcity, pre-ticked extras, or a decline button written to shame. They win a click and lose the customer.
- Put the answer to the main doubt within sight of the button: returns by the buy button, privacy by the phone field.

## Words

- Buttons say what happens: verb plus object ("Đặt lịch khám"). The same action has the same name everywhere.
- Say the point first. Short sentences, the user's own terms, no internal jargon.
- An error has three parts: what, why if known, how to go on. No blame, no codes alone, no jokes.
- Pick one form of address for the user in Vietnamese ("bạn", "quý khách", "anh/chị") and keep it.

## Everyone can use it

- Works with the keyboard alone, in reading order; focus is always visible; a dialog takes focus, holds it, closes with Escape and gives it back.
- Native elements first: `button`, `a`, `label`, `dialog`, `details`. Custom widgets follow the [ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/).
- One `h1`, headings in order, landmarks, a name for every control and icon button, `alt` that says what the picture tells.
- State changes that appear without a page load are announced (`aria-live`, or focus moved to the message).
- Content reflows at 320px with no sideways scrolling, tables and maps aside ([WCAG 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)); control edges and icons reach 3:1 ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).
