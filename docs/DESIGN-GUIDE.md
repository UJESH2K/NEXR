# Design guide: text sizes, buttons, colours

Use a style from these tables before inventing a new size. Sizes are real pixels at 1920, measured in the browser on 24 Dec 2026. The column "Laptop 1440" is from before the scaling described next: read it as 0.76 of the 1920 column. After changing one, run `python3 scripts/measure-type.py` with the site on :3000 and update the table.

## One rem follows the window

From 1024px up, `1rem = 0.8417%` of the window width: 16px at 1900 and wider, 12.8px at 1521 (a 1920 laptop with Windows at 125%), never under 12.5px. So a page looks the same on every computer, only larger or smaller. On phones and tablets 1rem is 16px.

- Write sizes in `rem`, `vw` or `svh`, never in `px` (except lines of 1 to 3px).
- The tables below give the size at 1920. At 1521 multiply by 0.8. Running text never goes under 14.5px, menus and footer never under 12px.
- Check every change at 1521 x 766 with a pixel ratio of 1.25: that is what NEXR sees.

## Page edge and alignment

One left line and one right line for the whole page, as on inner.world. The logo, headings, pictures, "Let's Connect" and the footer all start and end on them. Only background colours go past.

| Token (`app/globals.css`) | Value | Meaning |
| --- | --- | --- |
| `--edge` | 4% of the screen, 20px to 72px | Distance from the screen side |
| `--frame` | 1664px | Widest the content gets; past that it stays centred |

- Pictures end on the page edge with all four corners rounded. Never let one run off the screen. Exception: the strap of the headset on MeloVR.
- New section on a sub page: put its content in `.sp-wrap` and it lines up by itself.
- Home scene: text on the left, she stands in the middle, the rest on the right. Every right side uses the same column (`.story-col--aside`), which keeps clear of her. Content narrower than the column (the four points, the form) hugs the page edge, not her.
- Every home section uses the same heading sizes and the same parts. If a side has only a few words, add rows in the existing icon-and-text style (`.point`), as Let's Connect does with email, phone and office. No oversized titles and no pictures of people on the 3D scene (tried, rejected by NEXR).
- Home columns sit 5.5% of the screen above the middle, on every section.
- Form: one framed panel, 24px corners, boxed fields (48px), choices as buttons in two rows of two, full-width button.

## One section, one screen

From 1024px up every section fits the window, header included, at 1920 x 970 and 1521 x 766.

**Pictures** (NEXR, 24 Dec 2026, tenth round). Large enough to see, never the same one twice, and never the same kind of picture on two neighbouring sections.

| Picture | Size from 1024px | Block |
| --- | --- | --- |
| Figure on the first screen | 40 to 48% of the screen high. It helps the words and never fills the page | `hero` |
| Room on the first screen (Employers, Therapists) | 74% of the screen high, level with the words. Never a photo that fills half the screen (tried, rejected) | `hero`, `room` and `ward` |
| Person with four thoughts | 66% of the screen high in all, drawings 15% | `thoughts` |
| World card | Fills the card, two rows on one screen; words on the picture's own sky | `tiles`, `worlds` |
| Six places at once | Three by two, both rows on one screen, name cut into the lower left corner | `tiles`, `views` |
| Headset with a view inside | 43% of the screen high, strap from edge to edge | `imagine` |
| Arched picture with a button | 43% of the screen high | `tiles`, `doors` |
| Even row of three or four | 42% of the screen high, 20px corners | `tiles`, `gallery` |
| Ten conditions | Five in a row, 22% of the screen high | `tiles`, `wall` |
| Picture left, words right | 29% of the screen high | `tiles`, `rows` |
| Model, cut out | 27% of the screen high | `tiles`, `models` |
| Clay illustration | 28 to 32% of the screen high, no circle, no frame | `icons`, `process` (`trail` puts them on a path) |
| Cut-out on a coloured panel | 47% of the screen high, 26px corners | `columns` |
| Portraits | Round, 64 to 136px, 1px dark line | `welcome` |

No page name above the title: the header shows where you are. No coloured shape behind the people on MeloVR.

The first screen of every page is exactly one window high (`min-height: 100svh`). Nothing of the next section may show before scrolling.

Every page has its own first screen (`layout` of the `hero` block): `world` MeloWorld, `stage` MeloVR, `room` Employers, `campus` Colleges, `ward` Therapists, `crowd` About.

Headsets: only where the sentence is about the headset. A place in VR is shown as the place itself.

Grounds change gently: cream, deeper cream, peach. Warm brown at most once on a page. No near-black sections. Sage, plum and an orange Let's Connect were tried and rejected by NEXR on 24 Dec 2026.

**Calm.** This is a mental health site. Pictures never change size, jump or push others away under the pointer. Hover: scale 1.035 at most, over 2.4 s, in and out. Changing views: a fade of 1.8 s.

## Illustrations and icons

Sets of three to five points get clay illustrations (`public/images/clay/`): rounded clay objects in orange, teal, cream and brown, small floating balls, no people's faces up close, no ground, no circle.

`<GoldIcon icon={...} />` (`components/ui/GoldIcon.tsx`) is only for small signs beside text (email, phone, privacy). One flat colour: `#f7994f` on the scene, `#c24e00` on cream. No gradient.

## Loader, cursor, movement

| What | Rule |
| --- | --- |
| Loader | Name and line only. 0.45 s at least, 4.5 s at most, never on inner pages |
| Cursor | Orange arrow; orange hand on links and buttons (`--cursor-arrow`, `--cursor-hand` in `app/globals.css`) |
| Section change, mouse | 1.9 s, `power2.inOut` (`FEEL` in `components/overlay/SceneSteps.tsx`) |
| Section change, finger | 1.15 s, `power3.out` |
| Arrows on buttons | Right: another page. Down or up: elsewhere on this page. Up and out: a new tab |
| Reduced motion | No sparks, no counting, no moving ribbon or list |

## Phones

Phone styles go only inside `@media (max-width: 1023px)` / `(max-width: 767px)` or `(hover: none) and (pointer: coarse)`.

**Home.** One swipe, one section. All seven sections share one frame:

| Part | Rule |
| --- | --- |
| Header row | Logo, section name, menu. Nothing hangs in front of her face |
| Heading | Always starts on `--phone-top`. Measured on the phone: the tallest section's words set it, the figure gets everything above |
| Figure | Whole, raised hand to boots, never cut. The orange room is the ground for the words: no black sheet |
| Button | Always full width on the same line at the bottom |
| Words | One idea per section. Second paragraphs are left out; they are on the inner pages |
| Smallest text | 14px, body 16px |

**Inner pages.** Not the desktop page in one long column:

- pictures with words (products, places, doors, examples) are swiped sideways in a `Rail`; the next one always shows at the edge, dots underneath;
- four short points stand two by two, their titles and texts on shared lines; a whole process fits one screen;
- figures stand in two columns; three boxes are swiped;
- first screen: title, button, figure, words; nothing is wider than the screen or cut off.

**Who Can Benefit** on phones: tap one to read it, the button opens its page.

Check these sizes after any change (browser bars included): 320 x 568, 360 x 612, 375 x 553, 390 x 664, 412 x 780, and a tablet, 768 x 1024.

## Words that pop

Approved by NEXR on 22 Dec 2026, on every page. Someone should get the point of a section from these words alone. On the cream pages only headings and large statements carry them; small text is plain. Buttons, navigation, form, checklist questions and footer stay plain.

| Level | What | On the home scene | On the cream pages |
| --- | --- | --- | --- |
| Our names, every time | NEXR | Heading `#ffa033`, small text `#ffd08a` | Heading `#d15a00`, small text `#a83f00` |
| | MeloWorld | Heading `#ffb54a`, small text `#ffd08a` | Heading `#c24e00`, small text `#a83f00` |
| | MeloVR | Heading `#ffc794`, small text `#ffd08a` | Heading `#9c4513`, small text `#8c3f12` |
| Big name at the foot of the scene | NEXR / MeloWorld / MeloVR | `#ff7901` / `#ff9a3c` / `#ffb866` | |
| VR, VR therapy in a heading | | Bold `#ffc794` | Heading `#9c4513` |
| Key phrase, one per text ("privacy") | | Heading: apricot `#ffcf9c`, same weight. Small text: bold cream | Heading: `#9e4300`, same weight. Small text: bold |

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
| Section heading | `.beat-title` | 47 | 37 | 27 | Playfair 600 |
| Long heading | `.beat-title--long` | 45 | 36 | 26 | Playfair 600 |
| Tagline (MeloWorld, MeloVR) | `.beat-title--tagline` | 41 | 33 | 18 | Playfair 500 (phone: Manrope) |
| Small label above a heading | `.beat-eyebrow` | 16 | 16 | 16 | Manrope 600 |
| Bold statement, right side | `.aside-statement` | 30 | 24 | 18 | Playfair 500 |
| First paragraph, left / right | `.beat-lead` / `.aside-lead` | 22 / 22 | 19 / 18 | 16 | Manrope 400 |
| Body text | `.beat-body`, `.aside-body` | 19 | 16 | 16 | Manrope 400 |
| **Who Can Benefit:** names | `.who__name` | 22 | 18 | 17 | Manrope 600 |
| **Who Can Benefit:** question | `.aside-statement` | 30 | 24 | 16 | Playfair 500 (phone: Manrope 400) |
| Review: words / name | `.voice__quote` / `.voice__name` | 16 / 17 | 16 / 17 | 14 / 14 | Manrope 400 / 600 |
| **What Makes NEXR Different:** key words | `.point__key` | 34 | 27 | 20 | Playfair 600 |
| **What Makes NEXR Different:** other words | `.point__rest` | 19 | 16 | 15 | Manrope 500 |
| Let's Connect: email, phone | `.ways__link` | 22 | 17 | not shown | Manrope 600 |
| Let's Connect: office | `.ways__place` | 19 | 16 | not shown | Manrope 500 |
| Contact form heading | `.scene-form__heading` | 29 | 23 | 21 | Playfair 600 |

## Text sizes: sub pages (`app/subpages.css`)

| What | Class | 1920 | 1440 | 390 | Font, weight |
| --- | --- | --- | --- | --- | --- |
| Page title | `.sp-hero__title` | 54 | 44 | 33 | Playfair 500 |
| Statement beside the figure | `.sp-hero__lead` | 30 | 24 | 21 | Playfair 500 |
| Heading / text beside the figure | `.sp-hero__heading` / `__text` | 32 / 20 | 26 / 17 | 22 / 17 | Playfair 500 / Manrope 400 |
| The same on MeloVR | `.sp-hero--stage` | 43 / 22 | 34 / 17 | 22 / 17 | |
| Three phrases on MeloVR | `.sp-hero__points` | 32 | 25 | 22 | Playfair 500 |
| Sentence and buttons over the headset | `.sp-lens__sentence` | 22 | 17 | 17 | Manrope 500 / 600 |
| "That's what MeloVR makes possible." | `.sp-imagine__answer` | 76 | 59 | 34 | Playfair 500 |
| Text under the title / introductions | `.sp-hero__sub` / `.sp-intro` | 20 / 21 | 17 | 17 | Manrope 400 |
| Section heading | `.sp-h2` | 46 | 37 | 30 | Playfair 500 |
| Small heading over pictures | `.sp-h3` | 24 | 19 | 18 | Manrope 700 |
| Welcome to MeloWorld | `.sp-welcome__lead` | 31 | 25 | 21 | Playfair 500 |
| Name under or beside a picture | `.sp-tile__title` | 27 | 22 | 20 | Playfair 500 |
| World card title | `.world-card__title` | 32 | 26 | 25 | Playfair 500 |
| Name in the corner of a picture | `.sp-view__name` | 32 | 25 | 17 | Playfair 500 |
| Ten conditions | `.sp-tiles--wall .sp-tile__title` | 18 | 16 | 16 | Manrope 600 |
| Title under an illustration | `.sp-clays__title` | 28 | 23 | 21 | Playfair 500 |
| Key word of a thought | `.sp-thoughts strong` | 44 | 34 | 26 | Playfair 600 |
| Let's Connect, inner pages | `.sp-connect .sp-h2` | 92 | 72 | 42 | Playfair 500 |
| Text under any of these | `--sp-small` | 20 | 17 | 17 | Manrope 400 |
| Step name (drawings) | `.sp-step__name` | 29 | 24 | 22 | Playfair 500 |
| Checklist question / "If you answered yes" | `.sp-check__text` / `__yes` | 22 / 29 | 18 / 24 | 17 / 21 | Manrope 500 / Playfair 500 |
| Big figure, five in a row / alone | `.sp-stat__value` | 66 / 136 | 53 / 115 | 48 | Playfair 600 |
| Text under a figure / its source | `.sp-stat__text` / `__source` | 20 / 15 | 17 / 15 | 17 / 15 | Manrope 400 |
| Question / answer | `.sp-faq summary` / `p` | 27 / 20 | 23 / 17 | 20 / 17 | Playfair 500 / Manrope 400 |
| Orange line | `.ribbon__track b` | 29 | 25 | 23 | Playfair 600 |
| Small line over a heading | `.sp-over` | 16 | 16 | 16 | Manrope 600 |
| Form label / field / choice | `.scene-form` | 14 / 16 / 14.5 | 14 / 16 / 14.5 | 14 / 16 / 14.5 | Manrope 500 / 400 |

## Text sizes: navigation, buttons, footer

| What | Class | Size at every width |
| --- | --- | --- |
| Main button | `.scene-btn` | 16, Manrope 700 |
| Header "Let's Connect" | `.btn-primary` | 15, Manrope 600 |
| Header page links | `.sp-nav__link` | 14, Manrope 500 |
| Footer tagline | `.sp-foot__tagline` | 26 (laptop 22, phone 29), Playfair 400 |
| Footer headings / text and links | `.sp-foot__heading` / `.sp-foot__text`, `__link` | 14, Manrope |
| Helpline numbers | `.sp-foot__number` | 27 (phone 38), Playfair 600 |
| `// missing content` | `.template-note`, `.sp-todo` | 13, DM Mono |

## Buttons

One button everywhere: `.scene-btn`. 14px corners, at least 54px tall, arrow on the right. If it can be clicked, it is this button. No glass, no gradients.

| State | Look |
| --- | --- |
| Main action | Orange `#ff7901`, dark text |
| Second action beside it | Black `#120a05`, cream text (`.scene-btn--dark`) |
| Hover on a single button | Turns cream, arrow slides right |
| Opens a new tab | Same button, arrow pointing up and out |

In the 3D scene on phones `.scene-btn--dark` is cream, so the two buttons differ clearly on the orange ground.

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
| Peach | `#f8dcbb` | Third ground |
| Warm brown | `#4a2d1e` | The one dark section on a page |
| Espresso | `#24150c` | Text on cream, footer ground |
| Dark orange | `#9e4300` | Orange text on cream (the bright orange is too pale to read there) |
