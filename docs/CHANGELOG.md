# Changelog

Newest first. One entry per working session: what changed, where, and who supplied the words.

## 2026-12-28: loading skeletons

- **Pictures** on the inner pages have a quiet placeholder (`components/ui/Skeleton.tsx`). It shows only after 0.3 s of waiting and goes the moment the picture lands. No library, no React work: one listener in `app/layout.tsx`.
- **Page changes**: if a click takes longer than 0.18 s, the outline of the next page's first screen stands in (`components/site/RouteSkeleton.tsx`). On a normal connection it never shows. The way to the home page uses the same opening line as before.
- Not used where nothing is waited for: words, buttons, menus and the form are in the HTML already.
- Corrected: on a very slow phone the opening screen left after 7 s and showed the footer before the site was there (now 25 s, only if the script never comes). Inner pages no longer start with a dark frame.
- No Redis: every page is built in advance and there is no database or API to cache. Worth another look with a form backend, logins or bookings.

## 2026-12-25: larger college building

- Colleges, first screen on computers: the building is about 14% larger. Phones unchanged (it already fills the width there).

## 2026-12-24 (nineteenth round): a phone layout of its own

Source: NEXR's two messages of 24 Dec, 20:27 and 20:32. Desktop looks as before, except for the new cut-out of the hand.

- **Home scene on phones:** no black lower half. The orange room runs to the bottom of the screen and she is whole, from raised hand to boots, on a small stone. The space is worked out on the phone itself: the words are measured, she gets the rest (`lib/phoneFrame.ts`, `StoryOverlay.tsx`, `CameraRig.tsx`). Email and phone number share a row in the form.
- **Sub pages on phones:** products, places, doors, workshops, conditions, the "how VR therapy can help" points and the three study boxes are swiped sideways, with the next one showing at the edge. Four short points stand two by two: "beyond numbers", outcomes, How we work, Why MeloVR, Getting started, What makes NEXR different. Figures stand in two columns.
- Corrected: Colleges ran out of the screen on the right; About Us cut off its row of people; the letter stood on the address in Let's Connect.
- **The hand with the phone** (Employers) was cut out again from the original picture: no white rim, no white gap beside the thumb (`cutout/hand.webp`).

## 2026-12-24 (eighteenth round): two views in the headset back to the earlier ones

- "experience a crowded space" shows the train again, "a situation that makes you anxious" the glass walkway. NEXR prefers them although both also appear under Environments. The market and the job interview were removed.

## 2026-12-24 (seventeenth round): replaced pictures show at once

- NEXR still saw the old pictures after the last round: browser and Next keep a picture by its address, and the address had not changed. `pictureFor()` now adds a stamp of the content (`?v=...`), so a replaced picture always appears.
- The first screen of every page fills the whole window; nothing of the next section shows before scrolling. The figures stand on the lower edge of the screen instead of stepping into the next section.
- "Who Is MeloVR For?": the Therapists picture sits lower, both faces are free of the arch.

## 2026-12-24 (sixteenth round): 13 new photos

Only pictures changed, no words, sizes or code.

- **MeloVR:** three views inside the headset that appear nowhere else (a meeting room listening, a crowded market, a job interview); the Employers door shows a real open-plan office at work.
- **Employers:** relaxation, escapes and stress-relief without headsets; workshop, on-site support and customised programmes each with their own idea.
- **Therapists:** exposure, anxiety and relaxation without headsets.
- People from different parts of the world in all of them. Gemini's star is cropped off.
- Explore MeloWorld, forest card: the person in the middle is clearly an adult now.
- Still to do when Gemini allows more: `app-skills` and the ten `cond-*` photos.

## 2026-12-24 (fifteenth round): one size on every screen, smaller MeloVR figure

Source: NEXR's message of 24 Dec, 18:46, with three screenshots.

- **Sizes:** NEXR's laptop runs Windows at 125%, so everything looked 125% there and right only at 80% zoom. One rem now follows the width of the window (`--root-size` in `app/globals.css`): the site has the same proportions on every computer screen. Phones are unchanged. Button, menu, form and footer sizes were pixels and are rem now.
- **MeloVR, first screen:** the figure is about half as large; the section is no longer a full screen, so nothing stands empty.
- **MeloVR, headset:** the three situations are real buttons in one row with an eye sign; the chosen one is dark with a line that fills.
- **Employers, "beyond numbers":** no ring and no disc behind her.

## 2026-12-24 (fourteenth round): Let's Connect filled, page names gone

Source: NEXR's messages of 24 Dec, 18:27 and 18:29, with a screenshot.

- **Let's Connect on the inner pages:** the script's own sentence from the home page under the heading, a drawing of a letter in the middle, wider form.
- **First screens:** the small orange page name above the title is gone on every page (the header already shows it); the title moves up.
- **Therapists, first screen:** the scene is larger and stands level with the words, no empty space above it. (A photo filling half the screen was tried on Therapists and Employers and rejected.)
- **MeloVR, first screen:** no coloured arch behind the two people; they are larger.

## 2026-12-24 (thirteenth round): thoughts around her, three boxes, no empty corners

Source: NEXR's messages of 24 Dec, 18:10, 18:12 and 18:14, with two screenshots.

- **Employers, "beyond numbers":** she sits in the middle, a slow ring of dots around her, and the four points as thoughts with a drawing and the key word large: hesitate, struggle with participation, disconnected, one-time (`thoughts` block). The sentences themselves did not change.
- **MeloVR, Why VR Therapy:** three boxes and one sentence under them with two sources. The two figures whose sources do not contain them were replaced by figures that research did measure; see `docs/SOURCES.md`.
- **Empty space:** larger illustrations, portraits and pictures on every page, Let's Connect larger on the left and a wider form, a single group of links uses the whole width.

## 2026-12-24 (twelfth round): old colours back, a headset that shows the sentence, calmer pictures

Source: NEXR's message of 24 Dec, 18:06.

- **Colours:** back to the palette before the eleventh round, value for value: cream, deeper cream, peach, warm brown, espresso footer, orange line, Let's Connect on deeper cream.
- **MeloVR, first screen:** the floating plane, car, tower and microphone are gone.
- **MeloVR, second screen:** rebuilt. The sentence is smaller and in Manrope. Under it a headset, and in the headset the thing the sentence is talking about; words and view move on together every six seconds. "That's what MeloVR makes possible." is now the largest line (`Lens.tsx`).
- **Environments:** pictures no longer change size under the pointer. They only come a touch closer, over 2.4 seconds. The same calm speed on all other pictures.
- **Who Is MeloVR For?:** pictures cropped to the people, without the wall and ceiling above them.

## 2026-12-24 (eleventh round): MeloVR opening, six environments at once, new contrast colours

Source: NEXR's messages of 24 Dec, 17:35 and 17:39, with two screenshots.

- **MeloVR, first screen:** only what VR therapy is. Larger figure in front of an arch, with a plane, car, tower and microphone floating around it; the three short phrases left, each with a drawing; "What Is VR Therapy?" right.
- **MeloVR, second screen (new, `imagine` block):** "Imagine being able to..." as one large sentence with drawings inside it.
- Two sentences left out because the page says the same further down: "It allows individuals to experience challenging scenarios..." and "The experiences are selected according to your individual needs...". They are still in `docs/SCRIPT-melovr.txt`.
- **Environments:** all six pictures at once, three by two, the name in the corner of each. The one you point at opens a little. Replaces the single large picture (`Scenes.tsx` removed).
- **Therapists, Getting started:** a path through four stations that draws itself, with a drawing each and a button (`Trail.tsx`).
- **Colours:** beige bands are now sage, dark brown bands and the footer are plum (from Melo's hair). Let's Connect has its own orange ground that no other section uses; the moving line under it is plum. On the home page the line stays orange.
- 14 new drawings, made by us: `scripts/render-clay/`.

## 2026-12-24 (tenth round): own pictures for every page, slightly larger text

Source: NEXR's spoken notes of 24 Dec, 16:16, with two screenshots. No words on the site were changed.

**Text**
- Everything is about 10% larger: between the size of the eighth round (too big) and the ninth (too small), nearer to the ninth. Exact sizes: `docs/DESIGN-GUIDE.md`.
- On the inner pages only headings and large statements have a coloured phrase. Small text is plain.

**Pictures**
- No picture is used twice any more.
- Explore MeloWorld: every card is filled with its own place and time of day (sunny terrace, night cabin, forest circle, floating games, privacy bubble at dusk, street market). The picture melts into its own sky and the words stand there.
- MeloVR environments: one large picture through the visitor's own eyes, without headsets. The six names underneath change it; by itself it moves on every five seconds until somebody chooses.
- Colleges environments: the same six places as small models, cut out, free on the page.
- 22 clay illustrations in the style of "Your Journey Starts Here" replace the gold icons in circles.

**First screens, each its own**
- MeloVR: words use the full height beside the figures. Employers: an office built like a stage. Colleges: a campus with students. Therapists: a hospital room. About: a row of eleven people.

**Other sections**
- "Who Is MeloVR For?": three arched pictures, each with a real button.
- VR Wellness & Experience Centres: one even row of four, then one even row of three.
- "Beyond numbers": one picture left, four sentences right.
- How we work, How MeloVR works: warm peach ground, clay illustrations, no gradient.
- The near-black sections are gone. Dark ones are warm brown, and there is at most one per page.
- The yellow gold became rust brown on cream and soft apricot on the scene.

**Removed:** `Strip.tsx`, `VrHeadset.tsx`, the cut-outs `clinic`, `office`, `sofa`, `students`, and the six `env-*` photos.

## 2026-12-24 (ninth round) — smaller pictures, smaller text, new MeloWorld words

Source: NEXR's spoken notes of 24 Dec, 12:51, and the MeloWorld document, whose opening was rewritten. The other four documents had not changed.

**Home**
- "Scroll down" is on the first section only.
- Headings and side texts are about a third smaller and end before her hand. All columns sit a little above the middle of the screen (`.story-col--mid` in `app/home-scene.css`).
- First headline: only "space to be yourself" is lifted.
- What People Say About Us: review cards like an app store, with a picture, name, five stars and the words. Name, words and stars stay empty until there are real reviews (`lib/sections.ts`, beat 6).
- Form: one framed panel, boxed fields, "Are you a" as four buttons, full-width Submit. The same on every page (`ConnectForm.tsx`).

**MeloWorld**
- New words at the top. First screen: title in the middle, one line each side, a small cut-out person at the bottom centre with the island beside the phone.
- "You're not alone": eight portraits around the words, each turns into its avatar. Replaces the three pictures.
- Explore MeloWorld: six cards that lean towards the pointer; the picture in the corner grows.
- "Get started" goes to the form at the foot of the page.

**Every other page**
- Same first screen as MeloWorld. No large photo anywhere; pictures are cut-outs or small framed thumbnails.
- MeloVR: the first three sections are one screen, in rows and columns. Colleges: the first three too. Employers: "Why NEXR Exists" and its two parts are one screen.
- VR and VR therapy are lifted every time, and most headings have one lifted phrase (`lib/content/emphasis.ts`).

**Pictures:** people from different parts of the world. Gemini's star is cropped off every photo. 13 photos are no longer used and were removed.

**Footer:** about half a screen instead of more than one. No words were cut. The orange line is 57px, 130% of before.

**Removed blocks:** `story`, `split`. New: `welcome`, `columns`, `missing`.

## 2026-12-24 (eighth round) — NEXR's comments of 23 Dec, new pages from the new scripts

Sources: `Website_comments.docx`, NEXR's spoken notes, and five Google Docs (Landing Page, MeloWorld, MeloVR, Therapist, Corporate), copied to `docs/SCRIPT-*.txt`.

**Home**
1. Loading page: only the name and a thin line, in the scene's colours. It leaves as soon as the scene is ready, after 4.5 s at the latest, and does not show again when coming back to the home page.
2. Cursor: a small orange arrow, and an orange hand on anything clickable. Real browser cursors, so no lag. The old dot and ring are gone, and all code for them.
3. First section: new line from the script, the text is split left and right, "Two different experiences..." is gone, more space.
4. Its MeloWorld and MeloVR buttons go down to those sections.
5. The buttons in those two sections ("Explore MeloWorld", "Explore MeloVR") open the pages in a new tab.
6. "Scroll down" stays until someone scrolls, then stays small in the corner on every section that has another one below.
7. One scroll, one section, with a mouse, trackpad or keyboard too. 1.9 seconds, starts and ends gently; words leave and arrive with the movement. A trackpad flick never skips a section. After the last section one more scroll brings the footer.
8. Who Can Benefit: the three audiences on the left with gold icons, the chosen one lit in gold; its words and a normal orange button on the right.
9. What People Say About Us: finished layout of a testimonial list that moves slowly. The places say `// quote` and `// name` until real ones are supplied.
10. Form: "Are you a" with Corporate, Educational Institution, Therapist, Others. Every field is required.

**MeloWorld**
- Top fits one screen. Real person with a phone, the world rising out of it, moving sparks. No standing figure.
- The three questions are one row of three. The six features are one screen, small pictures beside the words. "Your Journey Starts Here" is smaller. "Still wondering" has four questions and fits one screen: left out are the two that the script's own comments call repeats.

**Every page**
- The orange line above the footer is 44px thin and its words move with the scroll (`components/site/Ribbon.tsx`).
- The contact form is on every inner page. "Let's Connect" goes down to it: no home page, no loader.

**New pages, from the scripts:** MeloVR, For Therapists, For Employers. For Colleges has no script yet: same layout, only NEXR's existing lines about students, and `//` notes for the rest.

**Pictures:** 40 photos made for NEXR with Gemini (`public/images/photo/`, list in `docs/IMAGE-SLOTS.md`).

**Figures:** each was checked against its source. What was left out and why: `docs/SOURCES.md`.

**Fixed:** going back to the home page tested the graphics card again each time, which froze weak computers; it is tested once per visit. The browser's back button now returns to the section on computers too.

**Removed files:** `cursor-follower.tsx`, `cursorStore.ts`, `hintStore.ts`, `Campfire.tsx`, `ClosingLine.tsx`, `SceneSwipe.tsx` (now `SceneSteps.tsx`).

## 2026-12-22 (seventh round) — phones

Laptop and desktop are unchanged: every page was compared pixel by pixel with the version before.

- Home: one swipe moves exactly one section, and the camera, pose and words move together (`components/overlay/SceneSwipe.tsx`). Before, the scene followed the finger loosely and then snapped a second time. The footer follows the last section with an ordinary scroll.
- Home: every section uses the same frame; her face is no longer behind the section name; no more 12px text. Form labels sit on the line and step up when a field is used.
- Inner pages: story, features and steps show one picture at a time with arrows and dots (`Rail.tsx`). MeloWorld is about 40% shorter. Solid header. The row of people no longer sticks over the questions.
- The phone's own back button returns to the section they left.
- Fixed: the closed section list was invisible but lay over the page and took taps meant for the form and buttons.
- The 3D scene draws at 1.5x on phones instead of 2x, for a smoother swipe.

## 2026-12-22 (sixth round) — Let's Connect

- The empty left side now has the company email, phone and office under the title, in the same icon-and-text rows as "What Makes NEXR Different?". Heading stays at the normal section size. Desktop and tablet; on phones the form needs the room. Files: `components/overlay/ConnectDetails.tsx`, `.ways` in `app/home-scene.css`.
- Tried and removed: a giant title with a group of people along the bottom. It did not match the rest of the site.

## 2026-12-22 (fifth round) — alignment, words that pop, contact form

- One page edge for header, home, sub pages and footer (`--edge`, `--frame` in `app/globals.css`). Before, there were three different margins.
- Sub pages: the top picture no longer runs off the right of the screen; it ends under "Let's Connect" with four rounded corners.
- Home: every right side uses one column; the four points and the contact form moved right, away from the figure. "Contact details:" is a centred heading over the form.
- Every page: our names in shades of orange, and one key phrase per text lifted (tried on the home left column only, then NEXR chose it everywhere). List in `lib/content/emphasis.ts`, rules in `docs/DESIGN-GUIDE.md`.
- Fixed: on tablets (1024 to 1279px) the header buttons on sub pages drifted to the middle.

## 2026-12-22 (fourth round) — home: "Who Can Benefit" and "What Makes NEXR Different"

- Who Can Benefit: the three names are now the standard buttons. Black at rest, orange while open; pointing at one opens its text and closes the last. Text enlarged: question 19 → 26px, description 16 → 20px on a 1920 screen. Files: `Audiences` in `components/overlay/BeatAside.tsx`, `.door*` in `app/home-scene.css`.
- What Makes NEXR Different: each point has its key words large (Individual needs / Privacy / Immersive and interactive / everyday life), the rest small, and a line drawing. They arrive one by one; pointing at one dims the others. Words unchanged. Files: `Points` in `BeatAside.tsx`, `components/ui/PointDoodle.tsx`, `.point*` in `app/home-scene.css`, data in `lib/sections.ts`.
- Fixed: visitors with animations turned off never saw the four points. That version of the home page now also uses the site's own type and colours (`components/site/StaticHome.tsx`).
- New: `docs/DESIGN-GUIDE.md` (all text sizes, buttons, colours) and `scripts/measure-type.py`, which measures them.

## 2026-12-22 (third round) — story, people, one footer

- One footer on every page, home included, with all company details, the wellbeing disclaimer and helplines (words supplied by NEXR). The separate home footer strip and the sub-page notes block are gone. Trademark and clinical partners are left out on request.
- `/meloworld`: the three questions are now a picture story; "Your Journey Starts Here" is four large pictures; the checklist gathers people as you tick; the closing line hides a surprise.
- Eight different people replace the recoloured mascots. The mascot is only the guide.
- Image templates: `docs/IMAGE-SLOTS.md` + `public/images/final/`.
- Home: scene unchanged. "Let's Connect" in the header now works on the home page.
- Still to supply: social links, Privacy / Terms / Cookie texts, testimonials, intro video, real images, scripts for the other sub pages.

## 2026-12-22 (second round) — after NEXR's review

- Home: navigator back to black; glass cards, gradients and boxed form removed, text set straight on the scene; "Who Can Benefit" is three large names that open as you point; giant background NEXR and "Click to learn more" removed because they ran under or into copy; "Scroll down" moved clear. One button style site-wide.
- Button labels corrected to the ones drawn in the script: For Employers, For Colleges/ Universities, For Therapists, Start Your Journey Today, Get in Touch, Submit.
- Sub pages: cream, espresso and orange; same black navigator and buttons as home. `/meloworld` built in full from `docs/SCRIPT-meloworld.txt`.
- New images rendered from our own character: `public/images/melo`, `public/images/world`.
- Placeholder text removed from the browser title, search description, loading screen and 404 page. Default site address corrected from nexr.com to www.meloworld.in (`lib/seo.ts`; override with NEXT_PUBLIC_SITE_URL).
- Open question for the script writer: the doc's own comments flag two of the six MeloWorld questions (3rd and 5th) as repetitive. All six are kept.

## 2026-12-22 — new home script, light sub pages, faster load

**Words**
- Home copy replaced with the approved script (Google Doc "NEXR", Dec 2026) → `lib/sections.ts`. Plain-text copy kept at `docs/SCRIPT-home-v2.txt`.
- Button labels and audience names were supplied by NEXR in chat (the doc's buttons are drawings): MeloWorld, MeloVR, Employees, Colleges & Universities, Therapists, Start your journey today, Get in touch, Submit.
- Navigator short names (`word`) are cut from the script's own headings: NEXR, MeloWorld, MeloVR, Who Can Benefit, What Makes NEXR Different, A Unique Lens, Let's Connect.
- Not yet supplied: testimonials, social links, Privacy Policy and Terms of Use URLs, Melo guide lines.

**Home scene**
- 7 beats instead of 6. Beat 7 (Let's Connect) reuses pose 5 so the character does not run off the end of its animation. `pose` per beat in `lib/sections.ts`; `POSE_COUNT = 6`.
- "What People Say About Us" sits beside "Let's Approach…" on beat 6, so the closing run is two beats, not three.
- Right-column content is now typed (`aside.kind`) and rendered by `components/overlay/BeatAside.tsx`.
- Buttons restyled light (white / orange, no dark brown gradient): `.btn-primary`, `.btn-cta`, navigator pill, menu button — end of `app/globals.css`.
- Scroll track scales with beat count (300svh per beat).
- Links to `/#connect` (and any `/#<beat id>`) glide to that beat.

**Routes**
- New: `/meloworld`, `/melovr`, `/for/corporates`, `/for/colleges`, `/for/clinics`, `/about` (light theme). All paths in `lib/routes.ts`.
- Old `/explore*`, `/approach`, `/trust`, `/contact` redirect (307) to the new routes — `next.config.ts`.
- Sitemap lists the new routes.

**Speed**
- Character model 4.0 MB → 0.8 MB (`character-v2.glb`: 2048² WebP textures, Draco). GPU memory for textures ~270 MB → ~67 MB, which was a cause of the stutter when the scene first appears.
- Model + decoder preloaded from the HTML; long-lived cache headers for models/decoder.

**Contact**
- Contact email → info@meloworld.in (`lib/contact.ts`). The Let's Connect form opens the visitor's mail app (there is no form backend yet).
