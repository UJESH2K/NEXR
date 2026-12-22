# Changelog

Newest first. One entry per working session: what changed, where, and who supplied the words.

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
