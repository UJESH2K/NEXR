/**
 * The beats of the home experience — one entry per scroll step.
 *
 * COPY RULE: every visible string here is copied verbatim from the approved
 * script, docs/SCRIPT-home-v3.txt (Google Doc "NEXR - Landing Page", 23 Dec 2026). Nothing is
 * paraphrased. Button labels are the ones drawn in the document.
 *
 * Layout: the left column carries `eyebrow`, `kicker`, `headline`, `body` and
 * `cta`; the right column carries `aside` (see BeatAside). The figure stands
 * between them.
 *
 * Seven beats, six poses: the model's clip has exactly POSE_COUNT poses, so
 * each beat names the one it holds (`pose`). Beat 07 (Let's Connect) turns
 * back to pose 05 — one natural transition rather than running off the clip.
 */

/** A button. `href` goes to a page (`newTab` opens it beside the site); `beat` moves the home scene to a beat id. */
export type Cta = { label: string; href?: string; beat?: string; newTab?: boolean }

export type PointDoodleName = 'individual' | 'privacy' | 'immersive' | 'everyday' | 'mail' | 'phone' | 'place'

/** `text` is the script's sentence. `key` is the part of it that is set large; it must appear in `text` as written. */
export type Point = { text: string; key: string; doodle: PointDoodleName }

export type Audience = {
  icon: 'corporate' | 'education' | 'therapist'
  title: string
  question: string
  body: string
  href: string
}

export type Aside =
  /** Supporting paragraphs and a button. */
  | { kind: 'detail'; paragraphs: string[]; buttons?: Cta[] }
  /** The three audiences: a list on the left, the chosen one on the right (components/overlay/Audiences.tsx). */
  | { kind: 'audiences'; items: Audience[] }
  /** Short points with a button. */
  | { kind: 'points'; items: Point[]; button?: Cta }
  /**
   * Testimonials. The script asks for short real quotes from users, therapists,
   * partner organisations or institutions. Each item is one of those voices;
   * until `quote`, `name` and `stars` (1-5, only a rating really given) are
   * filled in, a // note holds the place. `photo` is a stand-in too: replace it
   * with the person's or organisation's own picture along with the quote.
   */
  | { kind: 'testimonials'; heading: string; items: { from: string; photo: string; quote?: string; name?: string; stars?: number }[] }
  /** The contact form; its fields are in lib/content/connect.ts. */
  | { kind: 'form' }

export type Section = {
  id: string
  /** Which of the model's poses (0–5) the figure holds on this beat. */
  pose: number
  /** Short name for the navigator pill and the big background word. */
  word: string
  /**
   * True when the big word at the foot of the frame IS this beat's title. The
   * left column then leads with the kicker instead of repeating the name, and
   * beats without it show no big word: a name set twice is a name too many.
   */
  bigWord?: boolean
  /** Small line above the headline (a section heading in the script). */
  eyebrow?: string
  /** A quieter line between eyebrow and headline. */
  kicker?: string
  headline: string
  body: string[]
  cta?: Cta
  /** Where a click on this beat's floating panel leads. */
  href: string
  aside?: Aside
  /** Panel artwork drawn around the character during this beat. */
  images: string[]
  mark?: string
  /** Sky gradient [horizon, zenith] — see git history for the colour notes. */
  sky: [string, string]
  fog: string
  accent: string
}

import { ROUTES } from './routes'

export const SECTIONS: Section[] = [
  {
    // 01 — NEXR
    id: 'nexr',
    bigWord: true,
    pose: 0,
    word: 'NEXR',
    headline: 'A space to be yourself, with support that makes a difference.',
    body: [
      'Not everyone finds it easy to open up or put what they have learned in therapy into practice',
    ],
    href: ROUTES.about,
    aside: {
      kind: 'detail',
      paragraphs: [
        'At NEXR, we believe technology can help bridge these gaps.',
        'We are creating new ways to experience mental health support — through Virtual worlds and immersive VR technology - that encourages you to connect, express yourself and work towards meaningful change.',
      ],
      // These two move down the page, to the sections of the same name.
      buttons: [
        { label: 'MeloWorld', beat: 'meloworld' },
        { label: 'MeloVR', beat: 'melovr' },
      ],
    },
    images: ['/models/imgs/gap.webp'],
    sky: ['#9f6021', '#311c08'],
    fog: '#84501d',
    accent: '#ff7901',
  },
  {
    // 02 — Discover Our Solutions / MELOWORLD
    id: 'meloworld',
    bigWord: true,
    pose: 1,
    word: 'MeloWorld',
    eyebrow: 'Discover Our Solutions',
    kicker: 'A safe space that respects your privacy.',
    headline: 'MeloWorld',
    body: [],
    cta: { label: 'Explore MeloWorld', href: ROUTES.meloworld, newTab: true },
    href: ROUTES.meloworld,
    aside: {
      kind: 'detail',
      paragraphs: [
        'A virtual world where you can share your thoughts and experiences comfortably, without revealing your identity. We respect your need for anonymity and believe it should never be a barrier to seeking support.',
        'Join MeloWorld through an avatar, speak your mind freely, connect with a supportive community and seek guidance from trained professionals, without any fear of being judged.',
      ],
    },
    images: ['/models/imgs/meloworld.webp'],
    mark: '/brand/meloworld-mark.webp',
    sky: ['#a25f20', '#321c08'],
    fog: '#87501d',
    accent: '#ff8118',
  },
  {
    // 03 — MELOVR
    id: 'melovr',
    bigWord: true,
    pose: 2,
    word: 'MeloVR',
    eyebrow: 'Discover Our Solutions',
    kicker: 'VR therapy that simulates real-life scenarios to face fears and overcome challenges',
    headline: 'MeloVR',
    body: [],
    cta: { label: 'Explore MeloVR', href: ROUTES.melovr, newTab: true },
    href: ROUTES.melovr,
    aside: {
      kind: 'detail',
      paragraphs: [
        'A clinician-led virtual reality therapy platform that helps you navigate real-life challenges in a safe, controlled environment.',
        'Users practice coping strategies in simulated scenarios, build confidence and are prepared to handle similar challenges more effectively in real-life situations.',
      ],
    },
    images: ['/models/imgs/vrworld.webp'],
    sky: ['#a65f20', '#341c08'],
    fog: '#89501c',
    accent: '#ff8a2a',
  },
  {
    // 04 — Who Can Benefit from NEXR?
    id: 'who',
    pose: 3,
    word: 'Who Can Benefit',
    headline: 'Who Can Benefit from NEXR?',
    body: [],
    href: ROUTES.corporates,
    aside: {
      kind: 'audiences',
      items: [
        {
          icon: 'corporate',
          title: 'For Employers',
          question: 'Your employees may have access to mental health resources. But do they feel comfortable using them?',
          body: 'Explore engaging ways to encourage connection, support and better mental wellbeing across your workplace.',
          href: ROUTES.corporates,
        },
        {
          icon: 'education',
          title: 'For Colleges/ Universities',
          question: 'A student\u2019s wellbeing matters just as much as their academic journey.',
          body: 'Create opportunities for students to connect, express themselves and access mental health support in a more approachable way.',
          href: ROUTES.colleges,
        },
        {
          icon: 'therapist',
          title: 'For Therapists',
          question: 'Your therapeutic approach deserves tools that can complement the way you work.',
          body: 'Explore how immersive technology can bring new possibilities to therapeutic experiences and patient engagement.',
          href: ROUTES.clinics,
        },
      ],
    },
    images: ['/models/imgs/OurApproach.webp'],
    sky: ['#a95e1f', '#361c08'],
    fog: '#8c4f1c',
    accent: '#ff8422',
  },
  {
    // 05 — What Makes NEXR Different?
    id: 'different',
    pose: 4,
    word: 'What Makes NEXR Different',
    headline: 'What Makes NEXR Different?',
    body: [],
    href: ROUTES.about,
    aside: {
      kind: 'points',
      items: [
        { text: 'Immersive and interactive experiences with purpose', key: 'Immersive and interactive', doodle: 'immersive' },
        { text: 'Privacy that encourages openness', key: 'Privacy', doodle: 'privacy' },
        { text: 'Designed around Individual needs', key: 'Individual needs', doodle: 'individual' },
        { text: 'Connecting support with everyday life', key: 'everyday life', doodle: 'everyday' },
      ],
      // Script: "The cta redirects to submit section".
      button: { label: 'Start Your Journey Today', beat: 'connect' },
    },
    images: ['/models/imgs/clinicallygrounded.webp'],
    sky: ['#ad5d1f', '#381c08'],
    fog: '#8f4f1c',
    accent: '#ff7d16',
  },
  {
    // 06 — Let's Approach Mental Health Support Through a Unique Lens
    id: 'approach',
    pose: 5,
    word: 'A Unique Lens',
    headline: 'Let\u2019s Approach Mental Health Support Through a Unique Lens',
    body: [
      'Whether you\u2019re a mental health professional, organisation or educational institution looking to explore an innovative approach to mental health support and drive meaningful progress, let\u2019s connect.',
    ],
    // Script: "The cta redirects to contact now below cta".
    cta: { label: 'Get in Touch', beat: 'connect' },
    href: ROUTES.connect,
    // "What People Say About Us" rides on this beat, beside the invitation,
    // so the closing run is two beats (voices + invitation, then the form)
    // instead of three thin ones.
    aside: {
      kind: 'testimonials',
      heading: 'What People Say About Us',
      items: [
        { from: 'User', photo: '/images/faces/face-2.webp' },
        { from: 'Therapist', photo: '/images/faces/therapist.webp' },
        { from: 'Partner organisation', photo: '/images/faces/partner.webp' },
        { from: 'Institution', photo: '/images/faces/institution.webp' },
      ],
    },
    images: ['/models/imgs/letsconnect.webp'],
    sky: ['#b05c1e', '#391c08'],
    fog: '#924e1b',
    accent: '#ff7609',
  },
  {
    // 07 — Let's Connect (form + footer). Pose turns back to 05.
    id: 'connect',
    pose: 4,
    word: 'Let\u2019s Connect',
    headline: 'Let\u2019s Connect',
    body: [],
    href: ROUTES.connect,
    aside: {
      kind: 'form',
    },
    images: ['/models/imgs/letsconnect.webp'],
    sky: ['#b35b1d', '#3a1c08'],
    fog: '#954e1b',
    accent: '#ff7901',
  },
]

export const SECTION_COUNT = SECTIONS.length

/** Poses baked into the character's animation clip (frames 1–91). */
export const POSE_COUNT = 6

/**
 * Look a beat up by id.
 *
 * The product pages (`/platform/meloworld`, `/trust`, and so on) are not part
 * of the scroll — each one is a single beat's argument told at length. They
 * used to carry their own copy of that beat's colours, keyed by matching a
 * page title string against a dictionary in PageShell. The keys and the titles
 * drifted apart within a few edits, silently: three of the five pages were
 * falling through to a default gradient and never showing their hero image at
 * all. Looking the beat up by its stable id instead of its display title means
 * a page can only be wrong about its own colours if it names the wrong beat.
 */
export function sectionById(id: string): Section {
  // Old interior pages still name beats that no longer exist; fall back to the
  // first beat's colours rather than failing the build.
  return SECTIONS.find((section) => section.id === id) ?? SECTIONS[0]
}

/** Every panel image in the deck, used to seed the ambient background field. */
export const ALL_PANEL_IMAGES = SECTIONS.flatMap((s) => s.images)
