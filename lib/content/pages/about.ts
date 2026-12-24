import { ROUTES } from '../../routes'
import { AUDIENCES, FORM_ID, SOLUTIONS, SUBPAGE_LABELS, clay, cutout, type SubpageContent } from '../subpages'

/** Words: docs/SCRIPT-home-v3.txt. */
export const ABOUT: SubpageContent = {
  key: 'about',
  name: SUBPAGE_LABELS.about,
  href: ROUTES.about,
  description: 'A space to be yourself, with support that makes a difference.',
  blocks: [
    {
      kind: 'hero',
      layout: 'crowd',
      headline: 'A space to be yourself, with support that makes a difference.',
      sub: ['Not everyone finds it easy to open up or put what they have learned in therapy into practice'],
      action: { label: 'Let\u2019s Connect', href: `#${FORM_ID}`, style: 'orange' },
      image: cutout('crowd'),
      left: {
        heading: 'At NEXR, we believe technology can help bridge these gaps.',
        body: [
          'We are creating new ways to experience mental health support — through Virtual worlds and immersive VR technology - that encourages you to connect, express yourself and work towards meaningful change.',
        ],
      },
      right: {
        lead: 'Two different experiences, one purpose: making mental health support more approachable and engaging.',
      },
    },
    {
      kind: 'icons',
      ground: 'peach',
      heading: 'What Makes NEXR Different?',
      items: [
        { image: clay('different', 1), text: 'Immersive and interactive experiences with purpose' },
        { image: clay('different', 2), text: 'Privacy that encourages openness' },
        { image: clay('different', 3), text: 'Designed around Individual needs' },
        { image: clay('different', 4), text: 'Connecting support with everyday life' },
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
}
