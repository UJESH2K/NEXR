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
| Home beats 1–7 | `lib/sections.ts` | `docs/SCRIPT-home-v2.txt` (Google Doc "NEXR") |
| MeloWorld page | `lib/content/subpages.ts` | `docs/SCRIPT-meloworld.txt` |
| Other sub pages | `lib/content/subpages.ts` | home script, until each gets its own |
| Footer | `lib/content/footer.ts` + `lib/content/company.ts` | script "Footer" + company details from NEXR |
| Melo guide bubbles | `lib/melo/script.ts` | old placeholder text; the guide is not shown on any live page |

Rule: components never hold copy; they render what these files give them. Every visible sentence must come from the script (see `docs/CHANGELOG.md` for who supplied what).

## Home scene (`/`)
- `lib/sections.ts` — one object per beat: text, buttons (`cta`), right-column content (`aside`), sky colours, and which character `pose` it holds.
- Beats: 1 NEXR · 2 MeloWorld · 3 MeloVR · 4 Who Can Benefit · 5 What Makes NEXR Different · 6 Let's Approach… + What People Say About Us · 7 Let's Connect (form). The normal site footer follows the scene.
- The character GLB has **6 poses** (`POSE_COUNT`). Beat 7 reuses pose 5 (index 4), so the move from beat 6 → 7 is one natural pose change instead of running past the end of the clip. Change `pose` in `lib/sections.ts` to try another.
- `components/overlay/StoryOverlay.tsx` — left column. `bigWord: true` on a beat means its name is the big word at the foot of the scene.
- `app/home-scene.css` — all type, buttons and form styling for the scene. Rules: no cards, no glass, no gradients; navigator and header button solid black. `.scene-btn` is THE button, used on every page.
- `components/overlay/BeatAside.tsx` — right column, one renderer per `aside.kind` (`statement`, `detail`, `audiences`, `points`, `testimonials`, `form`) + `CtaLink` (a button is either `href` → page or `beat` → glide to a beat).
- `components/overlay/ConnectDetails.tsx` — email, phone and office under "Let's Connect".
- `components/overlay/HomeScrollDriver.tsx` — scroll track (300svh per beat) → `lib/scrollStore.ts` progress. The track ends just after the last pose comes to rest (`lib/sceneTrack.ts`), then the footer slides over the still scene. While it does, `<html data-past-scene>` fades the navigator.
- `components/r3f/*` — the 3D scene (character, sky, panels, camera). `lib/cards.ts` holds the model URL.
- `components/site/StaticHome.tsx` — the no-WebGL / reduced-motion version of the same beats.
- Testimonials: add real quotes to beat 6 `aside.items` in `lib/sections.ts`. Until then `// Testimonial` notes hold the space.

## Sub pages (light theme)
See `docs/ARCHITECTURE-subpages.md` (`components/subpage/*`).

## Images
- **Real images go in `public/images/final/`, using the slot names in `docs/IMAGE-SLOTS.md`.** A file there replaces the stand-in on its own; no code change.
- Stand-ins: `public/images/world/` (scenes), `steps/` (download, login, avatar, journey), `people/` (eight different people, cut out). Re-render with `scripts/render-poses/world.py` (scenes) and `people.py` (people, steps).
- The people are built from Quaternius "Ultimate Modular Men / Women" (CC0, free for commercial use; licence copy in `scripts/render-poses/people/`).
- `public/images/melo/mascot-wave.webp` — our own mascot. She guides; she is not one of the people. On sub pages she appears only in the guided-session scene and in the closing line's surprise.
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
- `docs/IMAGE-SLOTS.md` — every image and video slot: name, size, what it should show.
- `docs/CHANGELOG.md` — dated log of changes.
- `docs/SCRIPT-home-v2.txt` — plain-text copy of the approved script (source of truth for words).
