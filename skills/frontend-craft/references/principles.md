# Design principles

Why designs work, with sources. Use these to **make** decisions and to judge them; references from other sites only show how someone else answered. For what to choose in flows, navigation, states and forms see [ux.md](ux.md); for the details of buttons, fields, tables and the rest, [components.md](components.md). Rules marked *(practice)* are professional convention, the rest come from the research or standard linked.

## 1. Familiar skeleton, distinctive flesh

People judge a page's beauty within about 50ms. Pages rated best were **low in visual complexity and typical of their kind**; complex pages lost even when familiar, and unusual ones lost even when simple ([Tuch et al., Google](https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/)).

- Keep the skeleton users know from this kind of product: where navigation, price, search, cart and the main action sit, and the order of the page.
- Spend originality on the flesh: imagery, color, type, words, one interaction.
- An idea that makes people learn the page before using it costs more than it gives. Apply the idea to what they see, not to how they get around.

## 2. Hierarchy: decide the order, then build it

Write down what should be seen 1st, 2nd and 3rd. Then make the screen say so.

- **Three levels of emphasis per screen**, at most two large elements ([NN/g](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)). The product's type scale may hold more steps; one screen uses few of them.
- Emphasis is contrast **with the surroundings**, in size, value, saturation or space. To raise one thing, lower its neighbours before enlarging it.
- Use one or two of those signals per step. Bigger and bolder and colored and boxed is shouting *(practice)*.
- **Test**: blur the screenshot by 5 to 10px to see the groups, and by 20px to see what dominates. Does it match your written order?

## 3. Grouping: space is the first tool

Things close together read as one group ([NN/g](https://www.nngroup.com/articles/gestalt-proximity/)).

- The gap inside a group is clearly smaller than the gap around it: about half or less *(practice)*. A heading sits nearer its own text than the section above; a label nearer its own field than the next.
- Use a spacing scale with visible jumps, such as 4, 8, 16, 24, 40, 64, 96 *(practice)*. The same gap everywhere removes the grouping.
- Reach for a line, a tone or a box only when space cannot do it. Check groups again at each screen width, since stacking breaks them.
- Align to few edges. Each extra left edge is one more thing to parse *(practice)*.

## 4. Color: feeling comes from saturation, lightness and association

- **Saturation raises excitement; lightness raises pleasantness** ([Valdez & Mehrabian](https://pubmed.ncbi.nlm.nih.gov/7996122/)). Effects depend on hue, saturation and lightness together ([Wilms & Oberfeld](https://pubmed.ncbi.nlm.nih.gov/28612080/)), so "blue means trust" is not a rule to design by.
- **People like colors of things they like** ([Palmer & Schloss](https://pmc.ncbi.nlm.nih.gov/articles/PMC2889342)). List what this audience loves about the subject, and take the colors from there: ripe fruit, wet leaves, a familiar shop sign.
- Related hues look more harmonious ([Schloss & Palmer](https://palmerlab.berkeley.edu/pdf/Schloss%26Palmer%282011%29.pdf)); strong lightness contrast makes a pair more liked. A sound start: neighbouring hues, clearly different lightness, one distant hue for the action.
- Desaturating pleasant subjects makes them less pleasant. Food, plants and people deserve full color.

## 5. Images: information or nothing

- People study images that carry information, such as the real product and real people, and skip decorative ones and stock models ([NN/g](https://www.nngroup.com/articles/photos-as-web-content/)).
- **Test**: cover the image. If the visitor loses nothing about what they get, how big it is, how it works or who makes it, replace it.
- Show the product in use, at scale, from more than one angle, and large.

## 6. Attention on a persuading page

- The first 10 seconds decide whether people stay ([NN/g](https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/)). The first screen answers: what is it, for whom, what does it cost or give, what do I do next.
- About 57% of viewing time goes to the first screen and 74% to the first two ([NN/g, 2018](https://www.nngroup.com/articles/scrolling-and-attention/)). Put the strongest proof there, and let the next section peek in so the page does not look finished.
- People scan headings ([NN/g](https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/)). **Test**: read the headings alone. Do they tell the whole story, in the customer's words?
- **Trust** comes from design quality, openness about price, fees and contact, complete and current content, and links to outside proof ([NN/g](https://www.nngroup.com/articles/trustworthy-design/)). Answer the main doubt right beside the action.

## 7. Choice and action

- Decisions slow down as choices grow in number and complexity ([Hick's law](https://lawsofux.com/hicks-law/)). One main action per view; recommend a default. This concerns deciding, not scanning a sorted list.
- Targets are quicker to hit when large and near ([Fitts's law](https://lawsofux.com/fittss-law/)). At least 24 by 24px by [WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), 44px on touch.
- "Seven plus or minus two" is about memory, not menu length. Use it to chunk phone numbers and codes.

## 8. Response and state

- 0.1s feels instant, 1s keeps the train of thought, 10s is the limit of attention ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)). React to every press within 0.1s, show progress past 1s, and show a percentage and a way out past 10s.
- Check each flow against the [ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/): visible status, the user's words, undo, consistency, error prevention, recognition over recall, shortcuts, nothing superfluous, helpful errors, help.

## 9. Forms

- Ask only what is needed now. Most checkouts need about 8 fields and the average has 11.3 ([Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)). One full-name field beats two, all the more for Vietnamese names.
- Visible label above each field; say which fields are optional.
- Check on submit, keep what was typed, put the message beside the field, and say how to fix it in the label's own words: "Nhập số điện thoại gồm 10 số", not "Không hợp lệ" ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)). Long forms also get a summary at the top that takes focus.

## 10. Data

- Show amounts by length or position: bars, lines, dots. Area, angle and color are poor at amounts ([NN/g](https://www.nngroup.com/articles/dashboards-preattentive/)).
- Color marks category or exception, always backed by a shape, word or position. One red item among grays is found at once; when many things are red, none is *(practice)*.
- Give a number its comparison: target, limit, last week. A number alone cannot be judged *(practice)*.
- Tables serve four tasks: find, compare, view or edit one row, act on many ([NN/g](https://www.nngroup.com/articles/data-tables/)). Put a name people recognise first, keep headers visible, show active filters, and open details beside the table, not over it.

## Limits

Lab studies used screenshots and mostly Western participants, and several NN/g figures date from 2010 to 2019. Beauty also hides flaws: people rate attractive interfaces as easier than they are ([NN/g](https://www.nngroup.com/articles/aesthetic-usability-effect/)). When a principle and this project's real users disagree, believe the users.
