import type { ExploreTopic } from '../types'

/** Doc tab: "Meloworld". */
export const meloworld: ExploreTopic = {
  slug: 'meloworld',
  word: 'Subpage 3',
  eyebrow: 'Subpage 3',
  listNote: 'Text 1',
  title: 'Heading 1',
  lede: ['Text 1', 'Text 2'],
  hero: '/models/imgs/art/meloworld-left.webp',
  // The tab asks for an embedded intro/tutorial video beside the hero.
  // Paste the YouTube video id here (the part after "v=") to put it live.
  video: { title: 'Media 1' },
  mark: '/brand/meloworld-mark.webp',
  face: '/brand/melo/face-3.webp',
  accent: '#ff8a2a',
  tint: ['#a65f20', '#341c08'],
  readMoreLabel: 'Keep Reading',
  chapters: [
    {
      id: 'be-yourself',
      heading: 'Heading 2',
      paragraphs: ['Text 3'],
    },
    {
      id: 'belong',
      heading: 'Heading 3',
      paragraphs: ['Text 4', 'Text 5'],
      image: '/models/imgs/art/connect.webp',
    },
    {
      id: 'insight',
      heading: 'Heading 4',
      paragraphs: ['Text 6', 'Text 7'],
    },
  ],
  highlights: {
    heading: 'Heading 5',
    layout: 'steps',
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
    ],
  },
  deeper: [
    { label: 'Continue', href: '/explore/vr-wellness' },
    { label: 'Continue', href: '/trust' },
  ],
}
