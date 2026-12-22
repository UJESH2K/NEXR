# Design guide: text sizes, buttons, colours

Use a style from these tables before inventing a new size. Sizes are real pixels, measured in the browser on 22 Dec 2026. After changing one, run `python3 scripts/measure-type.py` with the site on :3000 and update the table.

## Page edge and alignment

One left line and one right line for the whole page, as on inner.world. The logo, headings, pictures, "Let's Connect" and the footer all start and end on them. Only background colours go past.

| Token (`app/globals.css`) | Value | Meaning |
| --- | --- | --- |
| `--edge` | 4% of the screen, 20px to 72px | Distance from the screen side |
| `--frame` | 1664px | Widest the content gets; past that it stays centred |

- Pictures end on the page edge with all four corners rounded. Never let one run off the screen.
- New section on a sub page: put its content in `.sp-wrap` and it lines up by itself.
- Home scene: text on the left, she stands in the middle, the rest on the right. Every right side uses the same column (`.story-col--aside`), which keeps clear of her. Content narrower than the column (the four points, the form) hugs the page edge, not her.
- Every home section uses the same heading sizes and the same parts. If a side has only a few words, add rows in the existing icon-and-text style (`.point`), as Let's Connect does with email, phone and office. No oversized titles and no pictures of people on the 3D scene (tried, rejected by NEXR).
- Form: heading centred over the fields, button centred under them (left-aligned on phones).

## Words that pop

Approved by NEXR on 22 Dec 2026, on every page. Someone should get the point of a section from these words alone. Buttons, navigation, form, checklist questions and footer stay plain.

| Level | What | On the home scene | On the cream pages |
| --- | --- | --- | --- |
| Our names, every time | NEXR | Heading `#ffa033`, small text `#ffd08a` | Heading `#d15a00`, small text `#a83f00` |
| | MeloWorld | Heading `#ffb54a`, small text `#ffd08a` | Heading `#c24e00`, small text `#a83f00` |
| | MeloVR | Heading `#ffca66`, small text `#ffd08a` | Heading `#a86400`, small text `#8a5200` |
| Big name at the foot of the scene | NEXR / MeloWorld / MeloVR | `#ff7901` / `#ff9a3c` / `#ffb866` | |
| Key phrase, one per text ("VR therapy", "privacy") | | Heading: apricot `#ffcf9c`, same weight. Small text: bold cream | Heading: `#9e4300`, same weight. Small text: bold |

Names are always bold (800). The pure brand orange is only used on the dark rock, because it is hard to read on the brown sky and on cream. Change the phrases in `lib/content/emphasis.ts`; the component is `components/ui/Emphasis.tsx`. New text: wrap it in `<Emphasis>` and add its key phrase to the list.

## Fonts

| Font | Used for | In CSS |
| --- | --- | --- |
| Playfair Display | Headings, key phrases, big questions | `--font-display` |
| Manrope | Body text, buttons, navigation, labels | `--font-sans` |
| DM Mono | `// missing content` notes only | `--font-mono` |
| Caveat | The hand-written "Scroll down" only | `--font-hand` |

Loaded in `app/layout.tsx`. Sizes grow with the screen (`clamp(min, vw, max)`), so each style has three numbers below.

## Text sizes: home scene (`app/home-scene.css`)

| What | Class | Big screen 1920 | Laptop 1440 | Phone 390 | Font, weight |
| --- | --- | --- | --- | --- | --- |
| Section heading | `.beat-title` | 64 | 56 | 32 | Playfair 600 |
| Long heading | `.beat-title--long` | 50 | 41 | 26 | Playfair 600 |
| Tagline (MeloWorld, MeloVR) | `.beat-title--tagline` | 44 | 37 | 18 | Playfair 500 (phone: Manrope) |
| Small label above a heading | `.beat-eyebrow` | 16 | 16 | 16 | Manrope 600 |
| Bold statement, right side | `.aside-statement` | 35 | 30 | 21 | Playfair 500 |
| First paragraph, left / right | `.beat-lead` / `.aside-lead` | 20 / 22 | 18 / 19 | 16 | Manrope 400 |
| Body text | `.beat-body`, `.aside-body` | 17 | 15 | 15 | Manrope 400 |
| **Who Can Benefit:** button | `.door__btn` | 22 | 17 | 17 | Manrope 700 |
| **Who Can Benefit:** question | `.door__question` | 26 | 21 | 16 | Manrope 500 (phone: 400) |
| **Who Can Benefit:** description | `.door__body` | 20 | 17 | not shown | Manrope 400 |
| **What Makes NEXR Different:** key words | `.point__key` | 42 | 32 | 24 | Playfair 600 |
| **What Makes NEXR Different:** other words | `.point__rest` | 19 | 16 | 16 | Manrope 500 |
| Let's Connect: email, phone | `.ways__link` | 24 | 19 | not shown | Manrope 600 |
| Let's Connect: office | `.ways__place` | 19 | 16 | not shown | Manrope 500 |
| Contact form heading | `.scene-form__heading` | 35 | 30 | 22 | Playfair 600 |

## Text sizes: sub pages (`app/globals.css`, "SUB PAGES v3")

| What | Class | 1920 | 1440 | 390 | Font, weight |
| --- | --- | --- | --- | --- | --- |
| Page title, short | `.sp-hero__title` | 68 | 62 | 40 | Playfair 500 |
| Page title, long | `.sp-hero__title--long` | 50 | 48 | 32 | Playfair 500 |
| Text under the title | `.sp-hero__sub` | 20 | 20 | 17 | Manrope 300 |
| Section heading | `.sp-h2` | 52 | 52 | 32 | Playfair 500 |
| "Your Journey Starts Here" | `.sp-steps__heading` | 68 | 66 | 38 | Playfair 500 |
| Story questions | `.sp-story__line` | 44 | 42 | 26 | Playfair 500 |
| Last story line | `.sp-story__panel--turn` | 50 | 46 | 26 | Playfair 500 |
| Text beside a picture: large / small | `.sp-split__text` / `.sp-split__body` | 40 / 18 | 40 / 18 | 26 / 16 | Playfair 400 / Manrope 300 |
| Feature name / text | `.sp-feature__title` / `__text` | 25 / 16 | 25 / 16 | 21 / 16 | Playfair 500 / Manrope 400 |
| Step name | `.sp-step__name` | 30 | 27 | 23 | Playfair 500 |
| Checklist question | `.sp-check__text` | 23 | 23 | 18 | Playfair 400 |
| "If you answered yes…" | `.sp-check__yes` | 37 | 37 | 25 | Playfair 500 |
| Orange closing line | `.sp-closing__line` | 75 | 61 | 42 | Playfair 500 |
| Page name, small headings | `.sp-hero__name`, `.sp-related__heading` | 15 | 15 | 15 | Manrope 600 |

## Text sizes: navigation, buttons, footer

| What | Class | Size at every width |
| --- | --- | --- |
| Main button | `.scene-btn` | 16, Manrope 700 |
| Header "Let's Connect" | `.btn-primary` | 15, Manrope 600 |
| Header page links | `.sp-nav__link` | 14, Manrope 500 |
| Footer tagline | `.sp-foot__tagline` | 42 (phone 29), Playfair 400 |
| Footer headings / text and links | `.sp-foot__heading` / `.sp-foot__text`, `__link` | 14 / 15, Manrope |
| Helpline numbers | `.sp-foot__number` | 38, Playfair 600 |
| `// missing content` | `.template-note`, `.sp-todo` | 13, DM Mono |

## Buttons

One button everywhere: `.scene-btn`. 14px corners, at least 54px tall, arrow on the right. If it can be clicked, it is this button. No glass, no gradients.

| State | Look |
| --- | --- |
| Main action | Orange `#ff7901`, dark text |
| Second action beside it | Black `#120a05`, cream text (`.scene-btn--dark`) |
| Hover on a single button | Turns cream, arrow slides right |
| **Set that opens** ("Who Can Benefit") | All black. The one you point at or tab to turns orange and opens its text; the last one closes. The first is open to start with. Clicking opens its page |
| Same set on phones | No hover there, so all three are orange with their question showing |

In the 3D scene on phones the ground is near black, so `.scene-btn--dark` is cream there.

## Lists of points

A list of short sentences is never set as equal lines. As in "What Makes NEXR Different": pick the 1 to 3 words that carry the point and set them large, keep the rest of the sentence small, add one line drawing, and let the points arrive one after another. The sentence itself never changes. In `lib/sections.ts` each point is `{ text, key, doodle }`; `key` is the large part and must appear in `text` exactly. Drawings are in `components/ui/PointDoodle.tsx`.

## Colours

| Name | Value | Used for |
| --- | --- | --- |
| Orange | `#ff7901` | Main buttons, accents. Text on it is always dark |
| Black | `#120a05` | Navigator, second buttons |
| Cream (scene text) | `#f6eddf` | Text on the 3D scene |
| Apricot | `#ffc99b` | Small labels and drawings on the scene |
| Cream, sub pages | `#f4e8d5`, `#eadac0`, `#d6c0a0` | Page ground, alternate band, empty picture box |
| Espresso | `#24150c` | Text on cream, footer ground |
| Dark orange | `#9e4300` | Orange text on cream (the bright orange is too pale to read there) |
