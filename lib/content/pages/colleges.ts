import { ROUTES } from '../../routes'
import { AUDIENCES, FORM_ID, SUBPAGE_HREFS, SUBPAGE_LABELS, cutout, type SubpageContent } from '../subpages'
import { ENVIRONMENT_MODELS } from './environments'

/**
 * There is no script for this page yet. Laid out like the Employers page, with
 * the only lines NEXR has written about students (landing and MeloVR scripts);
 * what is missing is a // line.
 */
export const COLLEGES: SubpageContent = {
  key: 'colleges',
  name: SUBPAGE_LABELS.colleges,
  href: SUBPAGE_HREFS.colleges,
  description:
    'Create opportunities for students to connect, express themselves and access mental health support in a more approachable way.',
  role: 'Educational Institution',
  blocks: [
    {
      kind: 'hero',
      layout: 'campus',
      headline: 'A student\u2019s wellbeing matters just as much as their academic journey.',
      sub: [
        'Create opportunities for students to connect, express themselves and access mental health support in a more approachable way.',
      ],
      action: { label: 'Let\u2019s Connect', href: `#${FORM_ID}`, style: 'orange' },
      image: cutout('campus'),
      left: {
        heading: 'A SAFE SPACE THAT RESPECTS YOUR PRIVACY.',
        sentenceCase: true,
        body: [
          'A virtual world where you can share your thoughts and experiences comfortably, without revealing your identity. We respect your need for anonymity and believe it should never be a barrier to seeking support.',
        ],
        action: { label: 'Explore MeloWorld', href: ROUTES.meloworld, style: 'solid' },
      },
      right: {
        heading: 'VR THERAPY THAT SIMULATES REAL-LIFE SCENARIOS TO face fears and overcome challenges',
        sentenceCase: true,
        body: [
          'From public speaking to social interactions, MeloVR offers immersive experiences that can help students prepare for situations that can feel overwhelming.',
        ],
        action: { label: 'Explore MeloVR', href: ROUTES.melovr, style: 'solid' },
      },
    },
    { ...ENVIRONMENT_MODELS, ground: 'peach' },
    {
      kind: 'missing',
      todo: ['// Statistics on student wellbeing, with sources', '// How we work with colleges and universities', '// Closing line'],
    },
    {
      kind: 'related',
      groups: [{ heading: AUDIENCES, links: ['corporates', 'clinics'] }],
    },
  ],
}
