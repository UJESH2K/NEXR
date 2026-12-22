# Sub pages (v3, cream + orange + espresso)

Routes: /meloworld, /melovr, /for/corporates, /for/colleges, /for/clinics, /about.
Labels everywhere: MeloWorld, MeloVR, For Employers, For Colleges & Universities, For Therapists, About Us.

## Content
- `lib/content/subpages.ts`: all words. /meloworld comes from docs/SCRIPT-meloworld.txt and the rest from
  docs/SCRIPT-home-v2.txt, verbatim. A page is an ordered `blocks` array (hero, story, features, steps,
  checklist, split, list, closing, related). **To add a section, add a block.**
- Missing content is a `todo` string written as a `// comment` ("// Image", "// Section copy"). It renders on the
  page because the client wants to see the gaps. It never shows a file path.
- `lib/content/footer.ts`: footer words. A link whose `href` is empty renders as `// Label`.

## Components
- `components/subpage/SubpageShell.tsx`: draws the blocks in order. Split blocks alternate sides on their own.
- `components/subpage/Blocks.tsx`: one component per block kind.
- `components/subpage/ActionButton.tsx`: buttons use the home classes (`.scene-btn`, `.scene-btn--dark`) plus
  `.btn-link`. An `href` of `#id` scrolls there through Lenis and focuses the first control.
- `components/subpage/SubNav.tsx`: the header's route list, all routes in one #120a05 pill from 1280px up.
- Story: one question per picture, pictures alternating sides, joined by a dashed line that draws as you scroll.
- `components/subpage/GatherChecklist.tsx`: each question you tick turns one grey figure into a person.
- `components/subpage/ClosingLine.tsx`: hidden surprise. Touch all four words and the mascot comes up and waves.
- `components/subpage/Campfire.tsx`: hidden surprise. Tap the fire in the hero picture and it sends up sparks. Only over our stand-in picture.
- Steps: four large pictures. Set `video.youtubeId` in `lib/content/subpages.ts` to show the intro video.
- `components/subpage/assets.ts`: `pictureFor()` prefers a same-named file in public/images/final/. Also a server-side `existsSync` check. A world image that has not landed yet keeps
  its 16:10 cream-200 box with "// Image". A missing figure renders nothing. No broken images, no layout jump.
- Hero: one world image (public/images/world/*.webp, 1600x1000) that runs off the right edge from 1024px, and
  ONE person (public/images/people/*) standing on its left edge on a flat blurred contact shadow.
- `lib/subpageMeta.ts` and `app/{meloworld,melovr,about}/page.tsx`, `app/for/*/page.tsx`: thin wrappers.

## Shared chrome (changed)
- `components/site/Header.tsx` uses `isLightRoute()` for the sub pages. Same floating chrome as `/`: no bar,
  the home's black `.btn-primary` "Let's Connect" and `.btn-round` menu, and SubNav instead of NavPill.
  Below 1280px the routes live in the menu sheet. `/` is unchanged.
- `components/site/SiteFooter.tsx`: espresso band, cream type, orange headings. The one
  footer, same on every page including `/`: links, wellbeing disclaimer and helplines, company details.
- `components/site/SiteGuide.tsx`: the old dark Melo guide is no longer mounted anywhere (it only had filler text).
- `components/site/RouteBackdrop.tsx`: the off-home floor is cream (#f4e8d5). Pages paint cream-50 over it.

## CSS (end of app/globals.css)
- **SITE TOKENS v3**: `--cream-50 #f4e8d5`, `--cream-100 #eadac0`, `--cream-200 #d6c0a0`, `--sand-400`,
  `--espresso-900 #24150c`, `--espresso-700`, `--cocoa-500 #5f3d26` (8.0:1 on cream-50, 5.5:1 on cream-200),
  `--orange-500 #ff7901` (fills, always with dark text), `--orange-600`, `--orange-700 #9e4300` (orange text,
  5.3:1 on cream-50; darkened from #b34e00, which fell to 4.3:1 on the new cream), `--apricot-300`.
- **SUB PAGES v3**: everything is namespaced `.sp-*` / `.btn-link`. `.scene-btn` is only adjusted under
  `.sp-page`, where the hover would otherwise turn cream-on-cream, the phone rule would make the dark button
  cream, and the focus ring needs to show on cream. No `.btn-cta`, `.btn-primary` or `.beatpill` rules.
- Reduced motion turns off the underline, arrow and tick transitions. Focus is a 3px orange-700 ring
  (apricot on espresso).
