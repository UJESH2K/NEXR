import { ROUTES } from '../../routes'
import { FORM_ID, SUBPAGE_HREFS, SUBPAGE_LABELS, clay, cutout, photo, type SubpageContent } from '../subpages'

/**
 * Words: docs/SCRIPT-corporate.txt. Every figure was checked against its
 * source (docs/SOURCES.md). Left out: "More than 1 in 4 people who begin
 * therapy leave early...", because the study it links to reports other numbers.
 */
const DELOITTE = 'https://www.deloitte.com/in/en/Industries/life-sciences-health-care/perspectives/gx-mental-health-2022.html'

export const CORPORATES: SubpageContent = {
  key: 'corporates',
  name: SUBPAGE_LABELS.corporates,
  href: SUBPAGE_HREFS.corporates,
  description:
    'NEXR brings together immersive VR experiences and human connection to create more engaging ways for employees to access wellbeing support.',
  role: 'Corporate',
  blocks: [
    {
      kind: 'hero',
      layout: 'room',
      headline: 'Mental health support your employees will actually use',
      action: { label: 'Partner with NEXR', href: `#${FORM_ID}`, style: 'orange' },
      image: cutout('office-room'),
      left: { lead: 'Many employees who need help never ask for it. Many who start do not stay.' },
      right: {
        lead: 'NEXR is built to change both, with Immersive VR, anonymous communities and professional support.',
      },
    },
    {
      kind: 'stats',
      heading: 'What doing nothing will cost you',
      intro:
        'Employee mental health doesn\u2019t just affect individuals. It affects the way organisations function, perform and grow.',
      items: [
        {
          value: '59%',
          text: 'of Indian employees report burnout symptoms, against a 22% global average',
          source: 'McKinsey Health Institute, 2023',
          href: 'https://www.mckinsey.com/mhi/our-insights/reframing-employee-health-moving-beyond-burnout-to-holistic-health',
        },
        {
          value: '47%',
          text: 'cited workplace stress as the biggest factor for poor mental health',
          source: 'Deloitte India, 2022',
          href: DELOITTE,
        },
        {
          value: '86%',
          text: 'of employees are struggling with mental health issues',
          source: 'CII-MediBuddy Corporate Wellness Index, 2025',
          href: 'https://surgeries.medibuddy.in/health-services/cii-report-2025',
        },
        {
          value: '\u20b91.1L Cr',
          text: 'estimated annual cost due to absenteeism, presenteeism and attrition',
          source: 'Deloitte India, 2022',
          href: DELOITTE,
        },
        {
          value: '39%',
          text: 'of affected employees took no action because of stigma',
          source: 'Deloitte, Mental health and well-being in the workplace, India, 2022',
          href: DELOITTE,
        },
      ],
    },
    {
      kind: 'thoughts',
      heading: 'But the challenge goes beyond numbers.',
      picture: cutout('alone'),
      items: [
        { image: clay('thought', 1), key: 'hesitate', text: 'Employees hesitate to seek help for fear of judgement.' },
        {
          image: clay('thought', 2),
          key: 'struggle with participation.',
          text: 'Workplace wellbeing initiatives often struggle with participation.',
        },
        {
          image: clay('thought', 3),
          key: 'disconnected',
          text: 'Employees may feel disconnected even when surrounded by colleagues.',
        },
        {
          image: clay('thought', 4),
          key: 'One-time',
          text: 'One-time wellness activities rarely encourage continuous engagement.',
        },
      ],
      outro:
        'Having a wellbeing programme is important. Making employees comfortable enough to use it is equally important.',
    },
    {
      kind: 'icons',
      ground: 'peach',
      heading: 'How Better Wellbeing Support your business',
      intro: 'A more supportive workplace can contribute to better organisational outcomes.',
      items: [
        {
          image: clay('outcomes', 1),
          title: 'Absenteeism',
          text: 'Address workplace stress and wellbeing concerns before they contribute to prolonged absence.',
        },
        {
          image: clay('outcomes', 2),
          title: 'Presenteeism',
          text: 'Support employees who are physically present but struggling to focus and perform.',
        },
        {
          image: clay('outcomes', 3),
          title: 'Employee Retention',
          text: 'Build a workplace where employees feel supported, valued and connected.',
        },
        {
          image: clay('outcomes', 4),
          title: 'Productivity',
          text: 'Encourage healthier work environments that support employee focus and engagement.',
        },
      ],
    },
    {
      kind: 'columns',
      over: 'Why NEXR Exists',
      heading: 'Workplace Wellbeing Beyond Traditional Programmes',
      intro: [
        'Traditional EAPs average under 5% utilisation. Even if you already offer an EAP, an app or a wellness day, having support available is not the same as people using it.',
        'NEXR brings together immersive VR experiences and human connection to create more engaging ways for employees to access wellbeing support.',
      ],
      items: [
        {
          heading: 'People are afraid to be seen asking',
          body: [
            '\u201cWill my manager find out? Will colleagues think I can\u2019t cope?\u201d For many, that fear is reason enough to stay silent.',
            'MeloWorld is an anonymous virtual world where you join as an avatar. No one sees your real name or face. Join peer groups, access professional support and take part in interactive activities with real people.',
          ],
          action: { label: 'Explore MeloWorld', href: ROUTES.meloworld, style: 'orange' },
          image: cutout('hand'),
        },
        {
          heading: 'People start, then drop off',
          body: [
            'MeloVR a Clinician - led immersive VR therapy solution that introduces guided virtual experiences into workplace wellbeing programmes.',
          ],
          action: { label: 'Explore MeloVR', href: ROUTES.melovr, style: 'orange' },
          image: cutout('headset'),
        },
      ],
    },
    {
      kind: 'tiles',
      ground: 'alt',
      over: 'Ways to support your employees',
      heading: 'VR Wellness & Experience Centres',
      intro: [
        'NEXR helps organisations introduce VR Wellness & Experience Centres within their workplaces, offering short, immersive VR experiences designed for relaxation and everyday stress relief.',
      ],
      subheading: 'What Employees Can Experience',
      layout: 'gallery',
      columns: 4,
      items: [
        { title: 'Immersive Nature Environments', image: photo('exp-nature') },
        { title: 'Guided Relaxation Experiences', image: photo('exp-relaxation') },
        { title: 'Virtual Escapes', image: photo('exp-escapes') },
        { title: 'Short Stress-Relief Sessions', image: photo('exp-centre') },
      ],
    },
    {
      kind: 'tiles',
      layout: 'gallery',
      columns: 3,
      items: [
        {
          title: 'Workplace Workshops',
          text: 'Interactive sessions on emotional wellbeing, stress management, resilience and communication.',
          image: photo('workshop'),
        },
        {
          title: 'On-Site Therapist Support',
          text: 'Make professional mental health support more accessible within the workplace.',
          image: photo('onsite'),
        },
        {
          title: 'Customised Wellbeing Programmes',
          text: 'Build activities and experiences around your employees\u2019 needs and organisational priorities.',
          image: photo('custom'),
        },
      ],
    },
    {
      kind: 'process',
      heading: 'HOW WE WORK',
      sentenceCase: true,
      ground: 'peach',
      items: [
        {
          title: 'Understand Your Needs',
          image: clay('work', 1),
          text: 'Understand your workforce, existing initiatives and wellbeing priorities.',
        },
        {
          title: 'Customise Your Programme',
          image: clay('work', 2),
          text: 'Identify the right mix of MeloWorld, MeloVR, VR Experience Centres and additional support.',
        },
        {
          title: 'Onboard Your Community',
          image: clay('work', 3),
          text: 'Introduce the solutions and help employees get started.',
        },
        {
          title: 'Launch & Improve',
          image: clay('work', 4),
          text: 'Gather feedback, review participation and improve the programme over time.',
        },
      ],
    },
    {
      kind: 'invite',
      heading: 'Let\u2019s Build a More Supportive Workplace.',
      body: 'Give your employees more opportunities to connect, participate and experience wellbeing support.',
      action: { label: 'Let\u2019s Talk', href: `#${FORM_ID}`, style: 'orange' },
    },
  ],
}
