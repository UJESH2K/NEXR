import type { ExploreTopic } from '../types'

/**
 * Doc tab: "VR Wellness". The hero is kept as it is (the tab marks it the
 * same), followed by the three environments.
 */
export const vrWellness: ExploreTopic = {
  slug: 'vr-wellness',
  word: 'Subpage 4',
  eyebrow: 'Subpage 4',
  listNote: 'Text 1',
  title: 'Heading 1',
  lede: 'Text 1',
  hero: '/models/imgs/art/vr-left.webp',
  face: '/brand/melo/face-4.webp',
  accent: '#ff8422',
  tint: ['#a95e1f', '#361c08'],
  readMoreLabel: 'Keep Reading',
  chapters: [],
  highlights: {
    heading: 'Heading 2',
    layout: 'audiences',
    items: [
      {
        id: 'workplaces',
        title: 'Heading 3',
        body: 'Text 2',
        cta: { label: 'Contact', href: '/contact' },
      },
      {
        id: 'education',
        title: 'Heading 4',
        body: 'Text 3',
        cta: { label: 'Contact', href: '/contact' },
      },
      {
        id: 'healthcare',
        title: 'Heading 5',
        body: 'Text 4',
        cta: { label: 'Contact', href: '/contact' },
      },
    ],
  },
  deeper: [
    { label: 'Continue', href: '/explore/meloworld' },
    { label: 'Continue', href: '/trust' },
  ],
}
