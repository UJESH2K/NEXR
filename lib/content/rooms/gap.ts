import type { ExploreTopic } from '../types'

/** Doc tab: "Gap page". */
export const gap: ExploreTopic = {
  slug: 'gap',
  word: 'Subpage 1',
  eyebrow: 'Subpage 1',
  listNote: 'Text 1',
  title: 'Heading 1',
  lede: 'Text 1',
  hero: '/models/imgs/art/gap-left.webp',
  face: '/brand/melo/face-1.webp',
  accent: '#ff7901',
  tint: ['#9f6021', '#311c08'],
  readMoreLabel: 'Keep Reading',
  chapters: [
    {
      id: 'first-step',
      heading: 'Heading 2',
      paragraphs: ['Text 2'],
    },
    {
      id: 'adapts',
      heading: 'Heading 3',
      paragraphs: ['Text 3'],
      image: '/models/imgs/art/clinical.webp',
    },
    {
      id: 'ways-in',
      heading: 'Heading 4',
      paragraphs: ['Text 4', 'Text 5'],
    },
  ],
  deeper: [
    { label: 'Continue', href: '/explore/belief' },
    { label: 'Continue', href: '/approach' },
  ],
}
