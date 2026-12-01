import type { ExploreTopic } from '../types'

/** Doc tab: "Belief page". */
export const belief: ExploreTopic = {
  slug: 'belief',
  word: 'Subpage 2',
  eyebrow: 'Subpage 2',
  listNote: 'Text 1',
  title: 'Heading 1',
  lede: 'Text 1',
  hero: '/models/imgs/art/approach.webp',
  face: '/brand/melo/face-2.webp',
  accent: '#ff8118',
  tint: ['#a25f20', '#321c08'],
  readMoreLabel: 'Our Belief',
  chapters: [
    {
      id: 'one-size',
      heading: 'Heading 2',
      paragraphs: ['Text 2', 'Text 3'],
    },
    {
      id: 'changes-everything',
      heading: 'Heading 3',
      paragraphs: ['Text 4', 'Text 5'],
      image: '/models/imgs/art/vr-left.webp',
    },
    {
      id: 'brought-to-life',
      heading: 'Heading 4',
      paragraphs: ['Text 6', 'Text 7'],
    },
  ],
  // The tab marks the rest of this page as staying the same.
  highlights: {
    heading: 'Heading 5',
    layout: 'bento',
    items: [
      {
        title: 'Heading 6',
        body: 'Text 8',
      },
      {
        title: 'Heading 7',
        body: 'Text 9',
      },
      {
        title: 'Heading 8',
        body: 'Text 10',
      },
      {
        title: 'Heading 9',
        body: 'Text 11',
      },
    ],
  },
  quote: 'Text 12',
  deeper: [
    { label: 'Continue', href: '/approach' },
    { label: 'Continue', href: '/explore/meloworld' },
  ],
}
