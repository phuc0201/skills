# Typography

## Language first, font second

List the languages on screen, then shortlist only fonts that cover them all. A missing glyph falls back to another font in the middle of a word, which looks broken to every native reader. The checker verifies this against Google Fonts; for other fonts, render the sample text and look.

**Vietnamese.** Checked on Google Fonts in December 2026:

- **Lack Vietnamese** though often picked: Poppins, DM Sans, DM Serif Display, Lato, Outfit, Bebas Neue, Instrument Sans, Instrument Serif, Figtree, Sora, Syne, Urbanist, Rubik, Karla, Albert Sans, Red Hat Display, Libre Baskerville, Young Serif.
- **Cover Vietnamese**, by character:
  - plain and neutral: Be Vietnam Pro, Public Sans, IBM Plex Sans, Libre Franklin, Work Sans, Noto Sans
  - with character: Bricolage Grotesque, Familjen Grotesk, Archivo, Hanken Grotesk, Epilogue, Alegreya Sans, Phudu
  - narrow or loud: Barlow Condensed, Archivo Narrow, Saira Condensed, Big Shoulders Display, Anton, Oswald
  - reading serif: Literata, Source Serif 4, Newsreader, Lora, Merriweather, Spectral, Petrona
  - display serif: Fraunces, Playfair Display, Cormorant Garamond, Prata, Yeseva One, Old Standard TT
  - monospace: IBM Plex Mono, JetBrains Mono

Vietnamese stacks two marks on one letter (ế, ỗ, ậ), so it needs more vertical room than English:

- body line height 1.6 to 1.75; headings 1.2 to 1.35, where English could take 1.0
- capitals carry marks above the cap line (Ế, Ỗ): check they are not clipped by `overflow: hidden` or touching the line above
- load the `vietnamese` subset; keep letter spacing at 0 or barely negative
- look closely for signs of weak Vietnamese: marks fainter than their letters, a mark touching the capital under it, uneven horns in "ươ", a word-sized gap in "ƯT", a hairline bar on "đ" ([Vietnamese Typography](https://www.vietnamesetypography.com/design-challenges/)); bold weights fail first
- judge headings on words such as "Nguyễn", "Đường", "ĐẶC BIỆT", "nghiêng"

**Other scripts**: Chinese, Japanese, Korean, Thai, Arabic and Hindi each need a font designed for that script, their own line height, and no italics or letter spacing borrowed from Latin. Arabic and Hebrew also mirror the layout: use logical properties (`margin-inline-start`).

Several languages on one product: test with the longest one, set `lang` on `<html>` and on any passage in another language.

## Choose with a reason

- **The first pairing that comes to mind is a habit**, as with color. For Vietnamese it tends to be Phudu with Be Vietnam Pro, or Alegreya Sans. Write it down, set it aside, and find the voice first: how would this subject's own lettering look on its sign, packet, form or book? Say it in words ("a stamped kiln mark", "a patient handwritten letter", "a road sign"), then set the real headline in four fonts that fit those words and compare them as an image.
- Across the three directions, no headline font repeats.
- Capitals throughout suit signs and short labels. A calm or careful voice wants sentence case.
- Pick by what the text does here: long reading, dense tables, short loud statements. Then by the subject's own voice.
- One family is often enough. Two must differ clearly in kind. A third needs a job nobody else can do.
- Inter, Roboto, Montserrat and the system font are choices too, right for dense tools. Taking them without a reason is an AI tell, and so is swapping them for this year's fashionable grotesque.

## Set the scale

- Use a few clearly separate sizes: about 5 to 7 steps, ratio 1.2 for dense tools and 1.25 to 1.5 for marketing. Neighbouring sizes such as 14, 15 and 16 blur the hierarchy.
- Body at least 16px for reading, 13 to 14px in dense tools. Lines of 45 to 75 characters.
- Numbers in tables: `font-variant-numeric: tabular-nums`, aligned right.
- Format numbers, money and dates for the locale (`1.250.000 ₫`, `31/12/2026`) with `Intl`.
