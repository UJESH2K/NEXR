# NEXR website — architecture

Short map of the code. Read this first; update it when you add a folder or a route.

## Stack
Next.js 15 (app router) · React 19 · TypeScript · Tailwind v4 · three.js via @react-three/fiber + drei · GSAP ScrollTrigger + Lenis (smooth scroll) · framer-motion. Deployed on Vercel.

## Routes (all paths live in `lib/routes.ts`)
| Route | File | What it is |
| --- | --- | --- |
| `/` | `app/page.tsx` | The 3D home scroll: 7 beats (see below). Dark/orange scene. |
| `/meloworld` | `app/meloworld/page.tsx` | MeloWorld sub page (light theme). |
| `/melovr` | `app/melovr/page.tsx` | MeloVR sub page (light theme). |
| `/for/corporates` | `app/for/corporates/page.tsx` | Employees / workplaces. |
| `/for/colleges` | `app/for/colleges/page.tsx` | Colleges & universities. |
| `/for/clinics` | `app/for/clinics/page.tsx` | Therapists, hospitals & clinics (links to MeloVR, not MeloWorld). |
| `/about` | `app/about/page.tsx` | About Us. |
| `/explore*`, `/approach`, `/trust`, `/contact` | old pages | Still in the repo, but **redirected** (307) in `next.config.ts` to the new routes. Delete once the new pages are signed off. |

## Where the words live (copy)
| Words | File | Source |
| --- | --- | --- |
| Home beats 1–7 | `lib/sections.ts` | `docs/SCRIPT-home-v3.txt` |
| Sub pages, one file each | `lib/content/pages/` | `docs/SCRIPT-meloworld.txt`, `-melovr`, `-therapist`, `-corporate` |
| Contact form | `lib/content/connect.ts` | scripts + NEXR's comments |
| Orange line | `lib/content/ribbon.ts` | MeloWorld script |
| Footer | `lib/content/footer.ts` + `lib/content/company.ts` | script "Footer" + company details from NEXR |
| Melo guide bubbles | `lib/melo/script.ts` | old placeholder text; the guide is not shown on any live page |

Rule: components never hold copy; they render what these files give them. Every visible sentence must come from the script (see `docs/CHANGELOG.md` for who supplied what).

## Home scene (`/`)
- `lib/sections.ts` — one object per beat: text, buttons (`cta`), right-column content (`aside`), sky colours, and which character `pose` it holds.
- Beats: 1 NEXR · 2 MeloWorld · 3 MeloVR · 4 Who Can Benefit · 5 What Makes NEXR Different · 6 Let's Approach… + What People Say About Us · 7 Let's Connect (form). The normal site footer follows the scene.
- The character GLB has **6 poses** (`POSE_COUNT`). Beat 7 reuses pose 5 (index 4), so the move from beat 6 → 7 is one natural pose change instead of running past the end of the clip. Change `pose` in `lib/sections.ts` to try another.
- `components/overlay/StoryOverlay.tsx` — left column. `bigWord: true` on a beat means its name is the big word at the foot of the scene.
- `app/home-scene.css` — all type, buttons and form styling for the scene. Rules: no glass, no gradients, cards only for reviews and the form; navigator and header button solid black. `.scene-btn` is THE button, used on every page.
- `components/overlay/BeatAside.tsx` — right column, one renderer per `aside.kind` (`detail`, `audiences`, `points`, `testimonials`, `form`) + `CtaLink` (a button is `href` → page, `newTab` → page in a new tab, or `beat` → move to a beat). `Audiences.tsx` and `Voices.tsx` hold the two larger ones.
- **Movement:** `components/overlay/SceneSteps.tsx`. One wheel turn, trackpad flick, swipe or key press = one beat, on every device. The page does not scroll while the scene is up; a tween moves one number (`scroll.homeProgress`), and camera, figure and words read it. `FEEL` holds the timing. `<html data-moving>` hides the words while it runs. It registers in `sceneDriver` (`lib/sceneTrack.ts`), which links, the navigator, the way back and back-to-top use.
- `lib/touchScene.ts` tells a finger from a mouse. `lib/phoneFrame.ts` holds the line between figure and words on phones: `StoryOverlay` measures the words, `--phone-top` places them, `CameraRig` and `Environment360` read the same value.
- `components/overlay/ConnectDetails.tsx` — email, phone and office under "Let's Connect".
- `components/overlay/HomeScrollDriver.tsx` — one empty screen in the page; the footer follows it and slides over the scene. While it does, `<html data-past-scene>` fades the navigator.
- `components/site/Curtain.tsx` + `Preloader.tsx` — the loader. Only while the figure is really loading.
- `components/r3f/*` — the 3D scene (character, sky, panels, camera). `lib/cards.ts` holds the model URL.
- `components/site/StaticHome.tsx` — the no-WebGL / reduced-motion version of the same beats.
- Testimonials: fill in `quote`, `name`, `stars` (only a rating somebody gave) and `photo` in beat 6 `aside.items` in `lib/sections.ts`. Until then `// quote` and empty stars hold the place.
- `components/site/ConnectForm.tsx` — the one form, home and sub pages. There is no backend: a complete form opens the visitor's mail app. To connect one, change `onSubmit` there.

## Sub pages (light theme)
See `docs/ARCHITECTURE-subpages.md` (`components/subpage/*`).

## Images
- What is where, and how to replace a picture: `docs/IMAGE-SLOTS.md`.
- `photo/`, `cutout/`, `faces/` (made with Gemini, 24 Dec 2026), `world/`, `steps/`, `people/` (rendered with `scripts/render-poses/`). Files in `final/` win over all of them.
- The people are built from Quaternius "Ultimate Modular Men / Women" (CC0, free for commercial use; licence copy in `scripts/render-poses/people/`).
- Not used any more, kept for now: `world/{gathering,alone,hesitate,relief,workplace,campus,therapy,vr-practice}.webp`, `people/person-{1,7,8}.webp`, `melo/`.
- `public/models/imgs/` — OLD black/green mock-ups with baked-in text. Do not use.

## Performance notes
- Character model: `public/models/character-v2.glb` (0.8 MB; textures 2048² WebP + Draco). The old 4 MB / 4096² version is still in `public/models/` — unused, can be deleted.
- `app/page.tsx` preloads the model and the Draco decoder with the HTML.
- `next.config.ts` `headers()` — `.glb` and `/draco` cached for a year (immutable). **Never overwrite a model in place: give it a new file name.** Images get 1 day + background refresh.
- Redis is not needed: there is no server data to cache. Vercel's CDN does the caching via the headers above.

## Docs folder
- `docs/ARCHITECTURE.md` — this file.
- `docs/ARCHITECTURE-subpages.md` — the light sub-page system.
- `docs/DESIGN-GUIDE.md` — page edge and alignment, words that pop, every text size, the button rules, colours. Check it before adding a style.
- `docs/IMAGE-SLOTS.md` — every picture and the video slot.
- `docs/SOURCES.md` — every figure on the site, its source, and what was left out.
- `docs/CHANGELOG.md` — dated log of changes.
- `docs/SCRIPT-*.txt` — plain-text copies of the approved scripts (source of truth for words). `home-v3` replaces `home-v2`.
