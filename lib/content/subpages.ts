import { ROUTES } from '../routes'

/**
 * The shapes the sub pages are built from. The words are in lib/content/pages/,
 * one file per page; the list of pages is lib/content/pages/index.ts.
 *
 * A page is an ordered list of blocks. Adding a section = adding a block;
 * components/subpage/Blocks.tsx draws each kind. Every block is made to fit one
 * laptop screen.
 *
 * Copy rule: words come from the scripts in docs/SCRIPT-*.txt, verbatim (a
 * paragraph may be split at a full stop). Anything not supplied yet is a
 * `// comment` line, shown on the page.
 */

export type SubpageKey = 'meloworld' | 'melovr' | 'corporates' | 'colleges' | 'clinics' | 'about'

// ── assets ─────────────────────────────────────────────────────────────────

/**
 * Photos (public/images/photo): made for NEXR with Gemini, 24 Dec 2026. A file
 * of the same name in public/images/final/ replaces any picture on the site:
 * docs/IMAGE-SLOTS.md.
 */
export const photo = (name: string) => `/images/photo/${name}.webp`
/** Scenes inside MeloWorld (public/images/world). */
export const world = (name: string) => `/images/world/${name}.webp`
/** Eight different people, transparent (public/images/people). */
export const person = (n: number) => `/images/people/person-${n}.webp`
/** People, rooms and things cut out of their background, transparent (public/images/cutout). */
export const cutout = (name: string) => `/images/cutout/${name}.webp`
/** Miniature places on a round base, transparent (public/images/model). */
export const model = (name: string) => `/images/model/${name}.webp`
/** Clay illustrations in the style of "Your Journey", transparent (public/images/clay). One set per section. */
export const clay = (set: 'help' | 'outcomes' | 'work' | 'session' | 'why' | 'different' | 'start' | 'what' | 'thought' | 'connect', n: number) => `/images/clay/${set}-${n}.webp`
/** Round portraits (public/images/faces): the same eight people as `person`, photographed and as avatar heads. */
export const face = (n: number) => `/images/faces/face-${n}.webp`
export const avatarHead = (n: number) => `/images/faces/avatar-${n}.webp`
/** Step illustrations, transparent (public/images/steps). */
export const step = (name: 'download' | 'login' | 'avatar' | 'journey') => `/images/steps/${name}.webp`

// ── blocks ─────────────────────────────────────────────────────────────────

export type Action = {
  label: string
  /** A route, or `#id` to scroll to a block on the same page. */
  href: string
  style: 'solid' | 'orange' | 'link'
}

/** What a section stands on: the page's cream, a deeper cream, peach, or warm brown (once per page at most). */
export type Ground = 'cream' | 'alt' | 'peach' | 'cocoa'

/** Words beside a picture. `lead` is one larger statement; use it or a heading. */
export type Side = { heading?: string; sentenceCase?: boolean; lead?: string; body?: string[]; action?: Action; points?: { text: string; image: string }[] }

/**
 * The first screen of a page. One picture, cut out, and the words around it.
 * Every page has its own arrangement, so no two pages open the same way:
 *   world      title on top, words left and right of a small figure (MeloWorld)
 *   stage      a large figure, three points left, the answer right (MeloVR)
 *   room       words left, a whole room right (Employers)
 *   ward       a hospital scene left, words right (Therapists)
 *   campus     a building in the middle, words at its sides (Colleges)
 *   crowd      a row of people along the foot of the screen (About)
 */
export type HeroBlock = {
  kind: 'hero'
  layout: 'world' | 'stage' | 'room' | 'ward' | 'campus' | 'crowd'
  headline: string
  /** The script sets some lines in capitals; show them in sentence case. */
  sentenceCase?: boolean
  sub?: string[]
  action: Action
  /** A cut-out, never a full photo. */
  image: string
  /** MeloWorld only: the island floats beside the phone. */
  island?: string
  left: Side
  right: Side
}

/** "You're not alone": words in the middle, people around them. Each turns into their avatar. */
export type WelcomeBlock = {
  kind: 'welcome'
  heading: string
  body: string[]
  note: string
  faces: { photo: string; avatar: string }[]
}

/**
 * A sentence, and a headset that shows what it is talking about. The full
 * sentence is `start` + the texts of `scenes` + `end`, exactly as in the script.
 */
export type ImagineBlock = {
  kind: 'imagine'
  start: string
  scenes: { text: string; image: string; focus?: string }[]
  end: string
  /** The large line under the headset. */
  answer: string
  body: string[]
  ground?: Ground
}

/** Two columns of words under one heading, each beside a picture on its own coloured panel. */
export type ColumnsBlock = {
  kind: 'columns'
  /** A quiet line above the heading (a section name in the script). */
  over?: string
  heading: string
  intro?: string[]
  items: { heading: string; body: string[]; action?: Action; image: string }[]
  ground?: Ground
}

export type Tile = {
  title: string
  text?: string
  image: string
  /** Which part of the picture to keep when it is cropped (CSS object-position). */
  focus?: string
  /** `doors`: where the button leads. */
  href?: string
  /** `worlds`: twice as wide as the others. */
  wide?: boolean
  /** `worlds`: the colour of the words, to suit the picture behind them. */
  words?: 'dark' | 'light'
  /** Worlds: colour of the picture's upper part; the words stand on it. */
  sky?: string
}

/** Pictures with words, all on one screen. */
export type TilesBlock = {
  kind: 'tiles'
  /** So a button elsewhere can lead here. */
  id?: string
  over?: string
  heading?: string
  sentenceCase?: boolean
  intro?: string[]
  /** A smaller heading right above the pictures. */
  subheading?: string
  items: Tile[]
  /**
   * `worlds`: cards filled with a place, the words on top (Explore MeloWorld).
   * `doors`: arched pictures with a button each. `gallery`: large pictures,
   * words underneath. `wall`: many pictures with a name each. `rows`: picture
   * left, words right, two by two. `models`: miniature places, cut out.
   * `views`: six large places at once, the name in the corner of each.
   */
  layout: 'worlds' | 'doors' | 'gallery' | 'wall' | 'rows' | 'models' | 'views'
  columns: 2 | 3 | 4 | 5
  note?: string
  ground?: Ground
}

/** Clay illustrations with a title and a line each. */
export type IconsBlock = {
  kind: 'icons'
  heading: string
  sentenceCase?: boolean
  intro?: string
  items: { image?: string; title?: string; text: string }[]
  outro?: string
  ground?: Ground
}

/**
 * A person in the middle and four thoughts around them. `key` is the part of
 * the sentence that is set large; it must appear in `text` exactly.
 */
export type ThoughtsBlock = {
  kind: 'thoughts'
  heading: string
  picture: string
  items: { image: string; text: string; key: string }[]
  outro?: string
  ground?: Ground
}

/** Numbered steps in order, with an illustration each. `trail`: along a path that draws itself. */
export type ProcessBlock = {
  kind: 'process'
  heading: string
  sentenceCase?: boolean
  intro?: string
  items: { title: string; text: string; image: string }[]
  layout?: 'trail'
  action?: Action
  ground?: Ground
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

/** Every figure carries the source it was checked against (docs/SOURCES.md). */
export type StatsBlock = {
  kind: 'stats'
  heading: string
  intro?: string
  items: { value: string; title?: string; text: string; source: string; href?: string }[]
  /** One sentence under the boxes, with its sources. */
  note?: { text: string; sources: { label: string; href: string }[] }
}

/** `// comment` lines for content NEXR still has to supply. */
export type MissingBlock = { kind: 'missing'; todo: string[] }

export type FaqBlock = { kind: 'faq'; heading: string; items: { q: string; a: string }[] }

/** Plain words that must be on the page (safety, intended use). */
export type NoticeBlock = { kind: 'notice'; heading: string; text: string }

/** A last invitation before the form. */
export type InviteBlock = { kind: 'invite'; heading: string; body: string; action: Action }

export type RelatedBlock = { kind: 'related'; groups: { heading: string; links: SubpageKey[] }[] }

export type Block =
  | HeroBlock | WelcomeBlock | ColumnsBlock | TilesBlock | ImagineBlock | IconsBlock | ProcessBlock | ThoughtsBlock | StepsBlock | ChecklistBlock
  | StatsBlock | MissingBlock | FaqBlock | NoticeBlock | InviteBlock | RelatedBlock

export type SubpageContent = {
  key: SubpageKey
  /** Page name: used as the browser title and shown small above the headline. */
  name: string
  href: string
  /** Search/social description: the page's own script line. */
  description: string
  /** Preselects "Are you a" in the form at the foot of the page. */
  role?: string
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

/** The form at the foot of every sub page (SubpageShell). */
export const FORM_ID = 'connect'

export const SUBPAGE_ACTIONS = {
  connect: { label: "Let's Connect", href: `#${FORM_ID}` },
} as const

/** Script headings reused over the cross-link groups. */
export const SOLUTIONS = 'Discover Our Solutions'
export const AUDIENCES = 'Who Can Benefit from NEXR?'

export const SUBPAGE_NAV = (
  ['meloworld', 'melovr', 'corporates', 'colleges', 'clinics', 'about'] as SubpageKey[]
).map((key) => ({ key, label: SUBPAGE_LABELS[key], href: SUBPAGE_HREFS[key] }))

/** Everything but the home scene is a light page, the 404 included. */
export const isLightRoute = (pathname: string | null) => !!pathname && pathname !== '/'

/** Pages that end with their own form, so "Let's Connect" stays on them. */
export const hasOwnForm = (pathname: string | null) => SUBPAGE_NAV.some((item) => item.href === pathname)
