# Photos

Real photos make a design judgeable: people react to the product, not to a gray box. Use them whenever the subject is a real thing, place or person and the user has not supplied images. Draw instead when the idea is a drawn world, or to explain how something works.

**Order of preference**: the user's own photos; openly licensed photos from the finder below; a drawing. Photos stand in for the real ones, so list them in the report as things to replace.

## Find and download

```
node <this skill>/scripts/photos.mjs search "Bat Trang pottery" --dir <project>/images
node <this skill>/scripts/photos.mjs get bat-trang-pottery/7 kiln-shelf --dir <project>/images
```

- Search in **two or three** plain, concrete English words; every extra word loses results. Object plus place or material ("rice bowl glaze", "Hanoi motorbike"). For moods, name a thing that has the mood ("armchair window"), not the mood.
- Default source is Wikimedia Commons: strong on places, crafts and objects. `--source openverse` adds studio-style stock, about 10 new searches a day, so keep it for the main image.
- Run one search at a time and pause between them; on HTTP 429 wait a minute. Aim for five searches or fewer.
- **Look at `sheet.html`** (screenshot it, or open the numbered previews) before choosing. Titles mislead.
- Unsplash and Pexels refuse automated downloads. If the user wants their quality, give them two or three search links and use the files they save.
- Add `images/.candidates/` to `.gitignore`. Download to the project; never link to someone else's server.

## Choose

1. **It answers the visitor's question**: what it is, how big, in whose hands, where. Pretty but unrelated is decoration.
2. **It is believable here**: Vietnamese streets, homes, food and people for a Vietnamese service.
3. **The set belongs together**: similar light, color temperature and distance. Four good photos from four worlds look worse than two that match.
4. **It survives the crop**: subject clear at phone width, with quiet space where text will sit.

**Variants of one product** (three glazes, four sizes) need the same object, angle and light. Look for one maker's or one museum's series, or recolor a single photo and list it as a stand-in. A different object per color tells the customer the wrong thing.

**Use each photo once.** If nothing passes, use fewer photos, or draw. Never fill a slot with an unrelated one, such as equipment where a map belongs. A weak photo drags the page down more than a missing one.

## Use

- Bring a mixed set together with one shared treatment: same ratio, same crop distance, a light common grade (`filter`, or a tinted overlay). Keep food, plants and skin in natural color.
- Take the accent or background color from the main photo.
- Text on a photo needs a calm area or a light scrim, and still has to meet contrast at its lightest point. A scrim that hides the picture means choosing another ([composition.md](composition.md)).
- Set `width`, `height` and useful `alt` text; load everything below the first screen lazily; keep each file under about 300 KB (`--width` sets the download size).
- **Photos of strangers show a scene, not an identity.** Never give one a name, a job, a quote or a health condition. For staff and customers without portraits, choose a build that needs none: their words, what they treat, their hours, set large as text. No circles with initials. Ask for real portraits in the report.
- CC BY and CC BY-SA require visible credit: link a "Nguồn ảnh" line in the footer to the entries in `CREDITS.md`.
