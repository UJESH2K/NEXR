# Pictures

To replace any picture: name the new file as in the tables (`.webp`, `.jpg` or `.png`), drop it in `public/images/final/`, redeploy. No code changes. Delete the file to go back. Keep the shape, or it is cropped.

All people below were made with Google Gemini on 24 Dec 2026, in the account signed in on NEXR's computer. **They are not real.** Never present them as patients, customers or staff.

Rules (NEXR, 24 Dec 2026): never the same picture twice, and not the same kind everywhere. People from everywhere, adults only. No headset unless the sentence is about it. Ask for nothing important at the bottom right and crop Gemini's star off.

## Cut-outs (`public/images/cutout/`, transparent)

| File | Where |
| --- | --- |
| `phone`, `island` | MeloWorld, top |
| `session` | MeloVR, top |
| `office-room` | Employers, top |
| `hospital` | Therapists, top |
| `alone` | Employers, "beyond numbers" |
| `hand`, `headset` | Employers, "Beyond Traditional Programmes" |
| `campus` | Colleges, top |
| `crowd` | About, top |

To make one: ask Gemini for a studio photo on pure white, everything visible down to the feet, then remove the background and save as transparent `.webp`.

## Round portraits (`public/images/faces/`)

| File | Where |
| --- | --- |
| `face-1` to `face-8`, `avatar-1` to `avatar-8` | MeloWorld, "You're not alone". Same number, same person: photo in front, avatar behind |
| `face-2`, `therapist`, `partner`, `institution` | Home, What People Say About Us. **Stand-ins: replace with the real reviewer's picture or logo** |

## Photos (`public/images/photo/`)

| File | Where |
| --- | --- |
| `pov-speaking`, `-flying`, `-heights`, `-driving`, `-crowded`, `-social` (1345 x 640) | MeloVR, environments |
| `see-audience` | MeloVR, inside the headset, first button. The other two use `pov-crowded` and `pov-heights` on purpose |
| `door-corporates`, `door-colleges`, `door-clinics` (800 x 915) | MeloVR, "Who Is MeloVR For?" |
| `cond-anxiety`, `-social`, `-phobia`, `-ptsd`, `-ocd`, `-substance`, `-flying`, `-heights`, `-test`, `-burnout` | Therapists, conditions |
| `app-exposure`, `-anxiety`, `-relax`, `-skills` | Therapists, applications |
| `exp-nature`, `-relaxation`, `-escapes`, `-centre` | Employers, experience centres |
| `workshop`, `onsite`, `custom` | Employers, ways to support |

## Models (`public/images/model/`, transparent)

`speaking`, `flying`, `heights`, `driving`, `crowded`, `social`: Colleges, environments.

## Clay illustrations (`public/images/clay/`, transparent)

| File | Where |
| --- | --- |
| `help-1` to `-5` | MeloVR, "How VR Therapy can help you" |
| `outcomes-1` to `-4`, `work-1` to `-4` | Employers |
| `session-1` to `-5`, `why-1` to `-4` | Therapists |
| `different-1` to `-4` | About |
| `what-1` to `-3` | MeloVR, first screen |
| `start-1` to `-4` | Therapists, Getting started |
| `thought-1` to `-4` | Employers, "beyond numbers" |
| `connect-1` | Let's Connect, every inner page |

`what`, `start`, `thought` and `connect` are our own 3D models: change shapes or colours in `scripts/render-clay/index.html`, then run `python3 scripts/render-clay/render.py`.

To make a set: ask Gemini for one wide sheet of the objects side by side on plain white, "matte clay, orange, teal, cream and brown, small floating balls", then cut each one out.

## Inside MeloWorld

| File | Where |
| --- | --- |
| `world/avatars`, `night`, `forest`, `games`, `dusk`, `square` | Explore MeloWorld. For a new one also set `sky` in `lib/content/pages/meloworld.ts` to the colour of its upper part |
| `download`, `login`, `avatar`, `journey` | Your Journey Starts Here (our own 3D scenes) |
| `person-5`, `person-2`, `person-6`, `person-3` | Still wondering: one appears per ticked question |

Real screenshots of the app would be better here than any picture.

## Intro video

Set `youtubeId` in the `steps` block of `lib/content/pages/meloworld.ts`. The `// MeloWorld intro video` line becomes the player.
