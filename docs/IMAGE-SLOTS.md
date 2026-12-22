# Image slots

Every picture on the site already has its place, with a stand-in rendered from our own scenes. When a final image is ready:

1. Name it exactly as in the table (`.webp`, `.jpg` or `.png`).
2. Drop it in `public/images/final/`.
3. Rebuild or redeploy. It replaces the stand-in; no code changes. Delete the file to go back.

"Cut-out" means a transparent background. Sizes are the recommended minimum; keep the shape, or the picture is cropped.

## MeloWorld page (`/meloworld`)

| Where | File name | Size (px) | What it shows |
| --- | --- | --- | --- |
| Top of the page | `gathering` | 1600 x 1000 | Different people together inside MeloWorld |
| Person in front of it | `person-1` | 600 x 1100, cut-out | One friendly person, full length |
| "Have you ever felt surrounded by people…" | `alone` | 1200 x 1200 | One person alone in a busy crowd |
| "Do you hesitate to open up…" | `hesitate` | 1200 x 1200 | The same person, holding back from family or friends |
| "Imagine how relieving it would be…" | `relief` | 1200 x 1200 | The same person at ease, talking, in MeloWorld |
| Your Avatar, Your Identity | `person-2`, `person-3`, `person-4` | 600 x 1100 each, cut-out | Three very different avatars |
| Support, Anytime | `arrive` | 1600 x 1000 | Someone entering MeloWorld |
| Guided Group & One-on-One sessions | `one-on-one` | 1600 x 1000 | A guide with a small group (the mascot belongs here) |
| Fun Meets Wellbeing | `play` | 1600 x 1000 | People playing together |
| Personalised Privacy Bubbles | `bubble` | 1600 x 1000 | Two people in their own private bubble |
| No Language Barriers | `language` | 1600 x 1000 | People talking across languages |
| Download the app | `download` | 1000 x 1000, cut-out | Phone, app downloading |
| Login with credentials | `login` | 1000 x 1000, cut-out | Phone, signing in |
| Create your Avatar | `avatar` | 1000 x 1000, cut-out | Building an avatar |
| Start your journey | `journey` | 1000 x 1000, cut-out | Stepping in |
| "Still wondering…" group | `person-2` to `person-7` | 600 x 1100 each, cut-out | Six different people; one appears per ticked question |

## Other pages

| Where | File name | Size (px) | What it shows |
| --- | --- | --- | --- |
| MeloVR, top | `vr-practice` + `person-6` | 1600 x 1000 | Practising a real-life situation in VR |
| MeloVR, second; For Therapists, top | `therapy` + `person-5` | 1600 x 1000 | A therapist guiding someone in a headset |
| For Employers, top | `workplace` + `person-4` | 1600 x 1000 | Colleagues talking |
| For Colleges & Universities, top | `campus` + `person-8` | 1600 x 1000 | Students (18+) on campus |
| About Us, top | `bubble` + `person-1` | 1600 x 1000 | |
| About Us, second | `gathering` | 1600 x 1000 | |
| About Us, third | `vr-practice` | 1600 x 1000 | |

A file used in two places changes in both.

## The mascot

She guides and helps; she is not one of the people in MeloWorld. On the sub pages she appears only as the guide in `one-on-one`, and as a hidden wave on "Create. Connect. Confide. Care." (touch all four words).

## Intro video

Set `youtubeId` in the MeloWorld `steps` block of `lib/content/subpages.ts`. The `// MeloWorld intro video` line becomes the player.
