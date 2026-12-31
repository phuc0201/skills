# Wireframe

Settle the layout in gray before any styling. Moving a box in a wireframe costs a line; moving it in a finished design costs the design. It is also the only stage where the user judges the structure without being swayed by color.

## Work it out in words first

1. **Task flow**: the steps from arriving to done, what each step needs, and where people go wrong ([ux.md](ux.md)). With several screens, list them and what links them.
2. **Content inventory**: every piece the screen must hold, marked *decides* (they cannot act without it), *supports*, or *can go*. Whatever serves no step goes now.
3. **Order**: the visitor's questions in the order they ask them. Each section answers one; name it by that question. Two sections with the same answer are one section.
4. **First screen**: what is seen 1st, 2nd and 3rd, on the phone and on the desktop.
5. **Width plan**: what each section becomes on phone, tablet and desktop ([responsive.md](responsive.md)).

## Choose a layout for each section by its content

| Content | Layout | Not |
| --- | --- | --- |
| One claim and its evidence | Split, uneven: 5/7 or 4/8 columns | Centered text over a decorative picture |
| Peers to browse | Grid, or a sideways strip on phones | A carousel that hides all but one |
| Options to compare | Table, or columns whose rows line up | Cards of unequal content |
| Steps in time | Numbered list or a line, in order | Unordered cards |
| One thing that matters most, plus others | One large, the rest small | Equal cards |
| Many records | Table or list with filters; detail beside it | Card grid |
| Long explanation | One column of 45 to 75 characters, with side notes | Full-width text |
| Questions and answers | Disclosure list; the most important answered in the open | Everything hidden |

**Compose the whole**:

- One grid for all sections: 12 columns on desktop, 8 on tablet, 4 on phone, with fixed gutters and margins. Text, pictures and controls start on its lines; two or three left edges per page.
- A content width of about 1100 to 1280px for pages, full width for tools. A section leaves it on purpose or not at all.
- Vary the shape and density of neighbouring sections because their content differs. Three sections in a row with the same layout read as filler, and so does heading, subtitle, tabs at the right on each of them.
- **Mark the centerpiece** ([composition.md](composition.md)): the one section made from the subject that answers the main doubt. Give it the most room, and write in it what it does.
- Fewer, fuller sections beat many thin ones. Something the user asked for that is minor (a blog, events) may be a strip or a page of its own.
- Space between sections is clearly larger than inside them, and not identical everywhere: more before a change of subject.
- **App screens**: navigation, then page title with its main action, then filters, then content. Fixed areas stay few, so that on a 768px-high laptop the content still gets most of the height.

## Draw it

Copy [../assets/preview/](../assets/preview/) to `.design-preview/` and add that folder to `.gitignore`. Then:

- Write the real structure in `page.html`: semantic HTML, real headings, labels and button text, real quantities (12 products if there are 12), the longest plausible name. The styled directions reuse this file, so nothing here is thrown away.
- Lay it out in `layout.css`, phone first, with the breakpoints of the width plan.
- `wireframe.css` supplies the gray look: boxes for pictures (class `ph`, saying what each shows), one font, one emphasis for the main action. **No color, photos, icons, brand fonts, rounded corners, shadows or motion.** Reaching for those means the layout is not carrying its weight yet.
- Avoid `vh` heights here; the viewer shows the page at full length.
- One layout, recommended. Add a second only when a real structural question is open (list or map first? one page or three steps?), and only for the part in question.
- For a tool, draw the main screen, plus the state that changes the layout most: empty, a selected row, a long form.

## Check before showing

Open `wireframe.html`: phone, tablet and desktop side by side. Capture it once with `shots.mjs .design-preview/page.html --out .design-shots`, and look.

1. Blur it. Are the 1st, 2nd and 3rd things the ones you wrote down?
2. Do the main task with a finger on the phone version. How many screens and taps before acting? Which doubt is unanswered at that moment?
3. Read only the headings and buttons. Is the story complete?
4. Remove each section in turn. If nothing is lost, leave it out.
5. Is the tablet a layout of its own?
6. Is the phone header one row with a menu button, and is the menu drawn open once?

## Ask

Send the path and a screenshot, then in the user's language: the order of sections with the question each answers, what the phone does differently, what you left out and why, and any structural choice that is theirs. Name the pictures it needs, section by section, and ask which of them they have. Say that color, type, the choice of pictures and the exact composition of the first screen and centerpiece come next, so they judge what is there, in what order, and how the task runs.

**Then stop.** Change the wireframe until they accept it. A request about color or style at this point is noted for the next step, not drawn.

After approval, **content, order and task are fixed; composition is not.** A direction may turn a list into a chart or a split into an overlap. Adding, dropping or moving a section goes back to the user.
