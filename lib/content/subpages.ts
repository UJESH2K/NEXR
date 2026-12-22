import { ROUTES } from '../routes'

/**
 * Every word on the sub pages, in one place.
 *
 * Sources, copied verbatim (a paragraph may be split at a full stop, never
 * reworded):
 *   - /meloworld            docs/SCRIPT-meloworld.txt
 *   - every other sub page  docs/SCRIPT-home-v2.txt
 * Page names and button labels are the only other words.
 *
 * Anything not supplied yet is a `todo` line written as a `// comment`. The
 * client asked to see the gaps that way, so they render on the page.
 *
 * A page is an ordered list of blocks. Adding a section = adding a block;
 * components/subpage/Blocks.tsx draws each kind.
 */

export type SubpageKey = 'meloworld' | 'melovr' | 'corporates' | 'colleges' | 'clinics' | 'about'

// ── assets ─────────────────────────────────────────────────────────────────

/**
 * Every picture below is a stand-in rendered from our own scenes. When a final
 * image arrives, drop it in public/images/final/ under the same name (any of
 * .webp .jpg .png) and it replaces the stand-in: docs/IMAGE-SLOTS.md.
 */
/** Scenes (public/images/world). Missing files render as a // slot. */
export type WorldName =
  | 'gathering' | 'one-on-one' | 'play' | 'bubble' | 'language' | 'arrive'
  | 'alone' | 'hesitate' | 'relief'
  | 'workplace' | 'campus' | 'therapy' | 'vr-practice'
export const world = (name: WorldName) => `/images/world/${name}.webp`

/** Eight different people, transparent (public/images/people). */
export const person = (n: number) => `/images/people/person-${n}.webp`

/** Step illustrations, transparent (public/images/steps). */
export const step = (name: 'download' | 'login' | 'avatar' | 'journey') => `/images/steps/${name}.webp`

/**
 * The mascot (public/images/melo). She guides and helps; she is not one of the
 * people in MeloWorld, so she appears in one scene and one hidden moment, not
 * on every page (NEXR, 22 Dec 2026).
 */
export const mascot = (name: string) => `/images/melo/${name}.webp`

/** One person standing in front of the hero's world image, at its left edge. */
export type Figure = { src: string; flip?: boolean }

// ── actions ────────────────────────────────────────────────────────────────

export type Action = {
  label: string
  /** A route, or `#id` to scroll to a block on the same page. */
  href: string
  style: 'solid' | 'orange' | 'link'
}

// ── blocks ─────────────────────────────────────────────────────────────────

export type HeroBlock = {
  kind: 'hero'
  headline: string
  /** The script sets some kickers in capitals; show them in sentence case. */
  sentenceCase?: boolean
  sub?: string
  actions: Action[]
  /** id on the button group, so other buttons can scroll back to it. */
  actionsId?: string
  note?: string
  world: string
  figure: Figure
}

/**
 * Lines told as a picture story: one scene per line, sides alternating, joined
 * by a dashed orange path. The last panel is the turn of the story and is set
 * larger.
 */
export type StoryBlock = { kind: 'story'; panels: { line: string; image: string }[] }

export type FeaturesBlock = {
  kind: 'features'
  heading: string
  items: {
    title: string
    text: string
    /** A scene, or a group of different people standing on cream. */
    image: { scene: string } | { people: string[] }
  }[]
}

export type StepsBlock = {
  kind: 'steps'
  heading: string
  steps: { label: string; image: string }[]
  note?: string
  /** Intro/tutorial video. Until there is an id, a // line holds its place. */
  video?: { title: string; youtubeId: string; todo: string }
  action?: Action
}

export type ChecklistBlock = {
  kind: 'checklist'
  heading: string
  items: string[]
  outro: string
  outroBody?: string
  action?: Action
  /** One person per question: ticking a question brings that person in. */
  people?: string[]
}

/** Text one side, image (or a // slot) the other; sides alternate down the page. */
export type SplitBlock = {
  kind: 'split'
  id: string
  text?: string
  body?: string
  todo?: string[]
  image?: string
  imageTodo?: string
}

export type ListBlock = { kind: 'list'; heading: string; items: string[] }

/** One large closing line on orange, before the footer. `guest` rises once every word is touched. */
export type ClosingBlock = { kind: 'closing'; line: string; guest?: string }

export type RelatedBlock = { kind: 'related'; groups: { heading: string; links: SubpageKey[] }[] }

export type Block =
  | HeroBlock
  | StoryBlock
  | FeaturesBlock
  | StepsBlock
  | ChecklistBlock
  | SplitBlock
  | ListBlock
  | ClosingBlock
  | RelatedBlock

export type SubpageContent = {
  key: SubpageKey
  /** Page name: used as the browser title and shown small above the headline. */
  name: string
  href: string
  /** Search/social description: the page's own script line. */
  description: string
  blocks: Block[]
}

// ── names ──────────────────────────────────────────────────────────────────

/** Labels from the MeloWorld doc's own drawings, used everywhere. */
export const SUBPAGE_LABELS: Record<SubpageKey, string> = {
  meloworld: 'MeloWorld',
  melovr: 'MeloVR',
  corporates: 'For Employers',
  colleges: 'For Colleges & Universities',
  clinics: 'For Therapists',
  about: 'About Us',
}

export const SUBPAGE_HREFS: Record<SubpageKey, string> = {
  meloworld: ROUTES.meloworld,
  melovr: ROUTES.melovr,
  corporates: ROUTES.corporates,
  colleges: ROUTES.colleges,
  clinics: ROUTES.clinics,
  about: ROUTES.about,
}

export const SUBPAGE_ACTIONS = {
  connect: { label: "Let's Connect", href: ROUTES.connect },
  back: { label: 'Back', href: ROUTES.home },
} as const

const CONNECT: Action = { ...SUBPAGE_ACTIONS.connect, style: 'solid' }
const BACK: Action = { ...SUBPAGE_ACTIONS.back, style: 'link' }

/** Script headings reused over the cross-link groups. */
const SOLUTIONS = 'Discover Our Solutions'
const AUDIENCES = 'Who Can Benefit from NEXR?'

// ── pages ──────────────────────────────────────────────────────────────────

const MELOWORLD: SubpageContent = {
  key: 'meloworld',
  name: SUBPAGE_LABELS.meloworld,
  href: ROUTES.meloworld,
  description:
    'Welcome to MeloWorld, an inclusive, safe virtual space where you can connect with real people through avatars without revealing your real-world identity to other users.',
  blocks: [
    {
      kind: 'hero',
      headline: "You're not alone. We hear you.",
      sub: "Welcome to MeloWorld, an inclusive, safe virtual space where you can connect with real people through avatars without revealing your real-world identity to other users. Share what's on your mind, find a supportive community and access guidance from trained professionals, anytime and anywhere.",
      actions: [
        { label: SUBPAGE_LABELS.corporates, href: ROUTES.corporates, style: 'solid' },
        { label: SUBPAGE_LABELS.colleges, href: ROUTES.colleges, style: 'orange' },
      ],
      actionsId: 'get-started',
      note: 'Your privacy matters to us, and we take it seriously.',
      world: world('gathering'),
      figure: { src: person(1) },
    },
    {
      kind: 'story',
      panels: [
        {
          line: 'Have you ever felt surrounded by people, yet had no one to share your worries with?',
          image: world('alone'),
        },
        {
          line: "Do you hesitate to open up to family or friends, afraid they won't understand you, or might judge you?",
          image: world('hesitate'),
        },
        {
          line: 'Imagine how relieving it would be to have a safe, judgment-free space where you can speak your mind, anytime and anywhere.',
          image: world('relief'),
        },
      ],
    },
    {
      kind: 'features',
      heading: 'Explore MeloWorld',
      items: [
        {
          title: 'Your Avatar, Your Identity',
          text: 'Join with an avatar to feel safer to open up and share',
          image: { people: [person(2), person(3), person(4)] },
        },
        { title: 'Support, Anytime', text: 'Access the space and support anytime you need', image: { scene: world('arrive') } },
        {
          title: 'Guided Group & One-on-One sessions',
          text: 'Insight-led mental health resources by trained professionals',
          image: { scene: world('one-on-one') },
        },
        {
          title: 'Fun Meets Wellbeing',
          text: 'A variety of gamified activities that turn support into an engaging experience',
          image: { scene: world('play') },
        },
        {
          title: 'Personalised Privacy Bubbles',
          text: 'Choose who you invite for deep, honest talks.',
          image: { scene: world('bubble') },
        },
        {
          title: 'No Language Barriers',
          text: 'Connect with peers who speak your language',
          image: { scene: world('language') },
        },
      ],
    },
    {
      kind: 'steps',
      heading: 'Your Journey Starts Here',
      steps: [
        { label: 'Download the app', image: step('download') },
        { label: 'login with credentials', image: step('login') },
        { label: 'Create your Avatar', image: step('avatar') },
        { label: 'Start your journey', image: step('journey') },
      ],
      note: 'Available on iOS and Android',
      video: { title: 'MeloWorld', youtubeId: '', todo: '// MeloWorld intro video' },
      action: { label: 'Get started', href: '#get-started', style: 'solid' },
    },
    {
      kind: 'checklist',
      heading: 'Still wondering if MeloWorld is the right step for you?',
      // All six kept; the doc flags 3 and 5 as similar to 6 and 3. Client decides.
      items: [
        'Do you wish you had someone to talk to without worrying about being judged?',
        'Do you feel more comfortable opening up anonymously?',
        'Are you looking for a safe space to share, listen and feel heard?',
        'Would you like access to mental health support and guidance from trained professionals?',
        "Do you wish to connect with people who understand what you're going through?",
        "Would you like a safe space to talk about what's on your mind, whenever you need it?",
      ],
      outro: 'If you answered yes to any of these, MeloWorld is here for you.',
      outroBody: 'Take the first step towards feeling heard, supported and connected.',
      people: [person(5), person(2), person(6), person(3), person(7), person(4)],
      action: { label: 'Get started', href: '#get-started', style: 'solid' },
    },
    { kind: 'closing', line: 'Create. Connect. Confide. Care.', guest: mascot('mascot-wave') },
  ],
}

const MELOVR: SubpageContent = {
  key: 'melovr',
  name: SUBPAGE_LABELS.melovr,
  href: ROUTES.melovr,
  description:
    'A clinician-led virtual reality therapy platform that helps you navigate real-life challenges in a safe, controlled environment.',
  blocks: [
    {
      kind: 'hero',
      headline: 'VR THERAPY THAT SIMULATES REAL-LIFE SCENARIOS TO face fears and overcome challenges',
      sentenceCase: true,
      sub: 'A clinician-led virtual reality therapy platform that helps you navigate real-life challenges in a safe, controlled environment.',
      actions: [CONNECT, BACK],
      world: world('vr-practice'),
      figure: { src: person(6) },
    },
    {
      kind: 'split',
      id: 'practice',
      text: 'Users practice coping strategies in simulated scenarios, build confidence and are prepared to handle similar challenges more effectively in real-life situations.',
      todo: ['// Supporting copy'],
      image: world('therapy'),
    },
    {
      kind: 'split',
      id: 'next',
      todo: ['// Section heading', '// Section copy'],
      imageTodo: '// Image',
    },
    {
      kind: 'related',
      groups: [
        { heading: SOLUTIONS, links: ['meloworld'] },
        { heading: AUDIENCES, links: ['corporates', 'colleges', 'clinics'] },
      ],
    },
  ],
}

const audience = (
  key: 'corporates' | 'colleges' | 'clinics',
  headline: string,
  sub: string,
  scene: WorldName,
  figure: Figure,
  related: RelatedBlock['groups'],
): SubpageContent => ({
  key,
  name: SUBPAGE_LABELS[key],
  href: SUBPAGE_HREFS[key],
  description: `${headline} ${sub}`,
  blocks: [
    { kind: 'hero', headline, sub, actions: [CONNECT, BACK], world: world(scene), figure },
    { kind: 'split', id: 'first', todo: ['// Section heading', '// Section copy'], imageTodo: '// Image' },
    { kind: 'split', id: 'second', todo: ['// Section heading', '// Section copy'], imageTodo: '// Image' },
    { kind: 'related', groups: related },
  ],
})

export const SUBPAGES: Record<SubpageKey, SubpageContent> = {
  meloworld: MELOWORLD,
  melovr: MELOVR,
  corporates: audience(
    'corporates',
    'Your employees may have access to mental health resources. But do they feel comfortable using them?',
    'Explore engaging ways to encourage connection, support and better mental wellbeing across your workplace.',
    'workplace',
    { src: person(4) },
    [
      { heading: SOLUTIONS, links: ['meloworld', 'melovr'] },
      { heading: AUDIENCES, links: ['colleges', 'clinics'] },
    ],
  ),
  colleges: audience(
    'colleges',
    "A student's wellbeing matters just as much as their academic journey.",
    'Create opportunities for students to connect, express themselves and access mental health support in a more approachable way.',
    'campus',
    { src: person(8) },
    [
      { heading: SOLUTIONS, links: ['meloworld', 'melovr'] },
      { heading: AUDIENCES, links: ['corporates', 'clinics'] },
    ],
  ),
  // Client rule: MeloWorld is not offered to hospitals, so MeloVR only.
  clinics: audience(
    'clinics',
    'Your therapeutic approach deserves tools that can complement the way you work.',
    'Explore how immersive technology can bring new possibilities to therapeutic experiences and patient engagement.',
    'therapy',
    { src: person(5) },
    [
      { heading: SOLUTIONS, links: ['melovr'] },
      { heading: AUDIENCES, links: ['corporates', 'colleges'] },
    ],
  ),
  about: {
    key: 'about',
    name: SUBPAGE_LABELS.about,
    href: ROUTES.about,
    description: 'Mental health support that is easy to reach and meaningful to experience',
    blocks: [
      {
        kind: 'hero',
        headline: 'Mental health support that is easy to reach and meaningful to experience',
        sub: 'Not everyone finds it easy to open up or put what they have learned in therapy into practice',
        actions: [CONNECT, BACK],
        world: world('bubble'),
        figure: { src: person(1) },
      },
      {
        kind: 'split',
        id: 'belief',
        text: 'At NEXR, we believe technology can help bridge these gaps.',
        body: 'We are creating new ways to experience mental health support — through Virtual worlds and immersive VR technology - that encourages you to connect, express yourself and work towards meaningful change.',
        image: world('gathering'),
      },
      {
        kind: 'split',
        id: 'purpose',
        text: 'Two different experiences. One purpose: making mental health support more approachable and engaging.',
        image: world('vr-practice'),
      },
      {
        kind: 'list',
        heading: 'What Makes NEXR Different?',
        items: [
          'Designed around Individual needs',
          'Privacy that encourages openness',
          'Immersive and interactive experiences with purpose',
          'Connecting support with everyday life',
        ],
      },
      {
        kind: 'related',
        groups: [
          { heading: SOLUTIONS, links: ['meloworld', 'melovr'] },
          { heading: AUDIENCES, links: ['corporates', 'colleges', 'clinics'] },
        ],
      },
    ],
  },
}

export const SUBPAGE_NAV = (
  ['meloworld', 'melovr', 'corporates', 'colleges', 'clinics', 'about'] as SubpageKey[]
).map((key) => ({ key, label: SUBPAGE_LABELS[key], href: SUBPAGE_HREFS[key] }))

/** Everything but the home scene is a light page, the 404 included. */
export const isLightRoute = (pathname: string | null) => !!pathname && pathname !== '/'
