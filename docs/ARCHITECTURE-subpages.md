# Sub pages (v3, cream + orange + espresso)

Routes: /meloworld, /melovr, /for/corporates, /for/colleges, /for/clinics, /about.
Labels everywhere: MeloWorld, MeloVR, For Employers, For Colleges & Universities, For Therapists, About Us.

## Content
- `ground`: `cream`, `alt` (deeper cream), `peach` or `cocoa` (warm brown, once per page).
- `lib/content/pages/*.ts`: the words, one file per page. A page is an ordered `blocks` array.
  **To add a section, add a block.** Shapes and helpers: `lib/content/subpages.ts`.
- Missing content is a `// comment` line, shown on the page because the client wants to see the gaps.
- Figures: every `stats` item carries its source; keep `docs/SOURCES.md` in step.

| Block | What it draws |
| --- | --- |
| `hero` | Title, introduction, button, words left and right, a picture. `layout` gives each page its own arrangement |
| `welcome` | Words in the middle, portraits around them that turn into avatars |
| `columns` | Two columns of words under one heading, a cut-out on a coloured panel beside each |
| `tiles` | Pictures with words. `layout`: `worlds` (words on the picture), `doors` (arched, with a button), `gallery` (even row), `wall` (many, a name each), `rows` (picture left), `models` (cut-outs), `views` (six places at once) |
| `imagine` | A sentence, and a headset that shows what it is talking about (`Lens.tsx`) |
| `icons` | Clay illustrations with a title and a line |
| `thoughts` | A person in the middle, four short points around them, each with a drawing and its key word large |
| `process` | Numbered steps with illustrations; `layout: 'trail'` puts them on a path that draws itself |
| `steps` | The four drawings of "Your Journey Starts Here", and the video |
| `checklist` | Questions; each tick brings one person in |
| `stats` | Large figures that count up once, with sources |
| `missing` | `//` lines for content still to come |
| `faq`, `notice`, `invite`, `related` | Questions, plain notice, last invitation, links |

## Components
- `components/subpage/SubpageShell.tsx`: draws the blocks in order, then `ConnectSection.tsx` (the form).
- `components/subpage/Blocks.tsx`: one component per block kind. Client parts: `WorldCards`, `Trail`, `Lens`, `CountUp`,
  `GatherChecklist`, `Rail`, `ActionButton`.
- `ActionButton.tsx`: the home's `.scene-btn`. An `href` of `#id` glides there (`lib/glideTo.ts`).
- `Rail.tsx`: below 768px a row is swiped sideways, `--slide` (app/subpages.css) sets how wide one item is; invisible above.
- `assets.ts`: `pictureFor()` prefers a same-named file in public/images/final/.

## Shared chrome (changed)
- `components/site/Header.tsx` uses `isLightRoute()` for the sub pages. "Let's Connect" glides to the page's own form (`hasOwnForm()`). Same floating chrome as `/`: no bar,
  the home's black `.btn-primary` "Let's Connect" and `.btn-round` menu, and SubNav instead of NavPill.
  Below 1280px the routes live in the menu sheet. `/` is unchanged.
- `components/site/SiteFooter.tsx`: espresso band, cream type, orange headings. The one
  footer, same on every page including `/`, with the moving orange line (`Ribbon.tsx`) on top: links, wellbeing disclaimer and helplines, company details.
- `components/site/SiteGuide.tsx`: the old dark Melo guide is no longer mounted anywhere (it only had filler text).
- `components/site/RouteBackdrop.tsx`: the off-home floor is cream (#f4e8d5). Pages paint cream-50 over it.

## CSS
Sections: `app/subpages.css`. Tokens, buttons on cream, header pill, related links and footer: `app/globals.css`.

- **SITE TOKENS v3**: `--cream-50 #f4e8d5`, `--cream-100 #eadac0`, `--cream-200 #d6c0a0`, `--sand-400`,
  `--espresso-900 #24150c`, `--espresso-700`, `--cocoa-500 #5f3d26` (8.0:1 on cream-50, 5.5:1 on cream-200),
  `--orange-500 #ff7901` (fills, always with dark text), `--orange-600`, `--orange-700 #9e4300` (orange text,
  5.3:1 on cream-50; darkened from #b34e00, which fell to 4.3:1 on the new cream), `--apricot-300`.
- **SUB PAGES v3**: everything is namespaced `.sp-*` / `.btn-link`. `.scene-btn` is only adjusted under
  `.sp-page`, where the hover would otherwise turn cream-on-cream, the phone rule would make the dark button
  cream, and the focus ring needs to show on cream. No `.btn-cta`, `.btn-primary` or `.beatpill` rules.
- Reduced motion turns off the underline, arrow and tick transitions. Focus is a 3px orange-700 ring
  (apricot on espresso).

## Loading

A new picture on a page: put `<Skeleton />` directly before its `<Image>`, inside the same `position: relative` box (`Picture` and `Cutout` in Blocks.tsx already do). A new page whose first screen has words left and picture right: add its address to `SIDE` in `RouteSkeleton.tsx`.
