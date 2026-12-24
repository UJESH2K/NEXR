import { FORM_ID, SUBPAGE_HREFS, SUBPAGE_LABELS, clay, cutout, photo, type SubpageContent } from '../subpages'

/**
 * Words: docs/SCRIPT-therapist.txt.
 * Client rule: MeloWorld is not offered to hospitals and therapists, so this
 * page speaks of MeloVR only.
 */
export const CLINICS: SubpageContent = {
  key: 'clinics',
  name: SUBPAGE_LABELS.clinics,
  href: SUBPAGE_HREFS.clinics,
  description:
    'MeloVR helps hospitals, clinics and mental health professionals bring immersive virtual experiences into their therapeutic practice.',
  role: 'Therapist',
  blocks: [
    {
      kind: 'hero',
      layout: 'ward',
      headline: 'Bringing VR into Mental Healthcare',
      action: { label: 'Connect with us', href: `#${FORM_ID}`, style: 'orange' },
      image: cutout('hospital'),
      left: { lead: 'Clinician-led VR therapy, powered by immersive technology.' },
      right: {
        body: [
          'MeloVR helps hospitals, clinics and mental health professionals bring immersive virtual experiences into their therapeutic practice.',
          'It supports patients through guided, interactive and controlled virtual environments.',
        ],
      },
    },
    {
      kind: 'tiles',
      heading: 'Conditions VR Therapy May Support',
      ground: 'alt',
      layout: 'wall',
      columns: 5,
      items: [
        { title: 'Anxiety Disorders', image: photo('cond-anxiety') },
        { title: 'Social Anxiety', image: photo('cond-social') },
        { title: 'Specific Phobias', image: photo('cond-phobia') },
        { title: 'PTSD & Trauma-Related Concerns', image: photo('cond-ptsd') },
        { title: 'Obsessive-Compulsive Disorder (OCD)', image: photo('cond-ocd') },
        { title: 'Substance Use Concerns', image: photo('cond-substance') },
        { title: 'Fear of Flying', image: photo('cond-flying') },
        { title: 'Fear of Heights', image: photo('cond-heights') },
        { title: 'Test Anxiety', image: photo('cond-test') },
        { title: 'Burnout & Stress-Related Concerns', image: photo('cond-burnout') },
      ],
      note: 'Clinical suitability and use depend on individual assessment and professional guidance.',
    },
    {
      kind: 'tiles',
      heading: 'THERAPEUTIC APPLICATIONS',
      sentenceCase: true,
      layout: 'rows',
      columns: 2,
      items: [
        {
          title: 'Exposure Therapy',
          text: 'Support gradual exposure to selected fear-provoking situations.',
          image: photo('app-exposure'),
        },
        {
          title: 'Anxiety Management',
          text: 'Introduce guided experiences to practise managing anxiety.',
          image: photo('app-anxiety'),
        },
        {
          title: 'Relaxation Experiences',
          text: 'Create immersive spaces for guided relaxation and calming exercises.',
          image: photo('app-relax'),
        },
        {
          title: 'Behavioural Skills Training',
          text: 'Help patients practise responses to selected real-world situations.',
          image: photo('app-skills'),
        },
      ],
    },
    {
      kind: 'process',
      heading: 'HOW MELOVR WORKS',
      sentenceCase: true,
      ground: 'peach',
      intro:
        'MeloVR brings virtual environments into the therapeutic process, with the mental health professional guiding each session.',
      items: [
        { title: 'Assess', image: clay('session', 1), text: 'Understand the patient\u2019s needs and therapeutic goals.' },
        { title: 'Select', image: clay('session', 2), text: 'Choose a suitable virtual experience.' },
        { title: 'Immerse', image: clay('session', 3), text: 'Introduce the patient to the VR environment.' },
        { title: 'Guide', image: clay('session', 4), text: 'Conduct the session with professional guidance.' },
        { title: 'Review', image: clay('session', 5), text: 'Discuss responses and plan the next steps.' },
      ],
    },
    {
      kind: 'icons',
      heading: 'WHY MELOVR?',
      sentenceCase: true,
      items: [
        {
          image: clay('why', 1),
          title: 'Immersive Therapeutic Environments',
          text: 'Introduce patients to interactive virtual experiences.',
        },
        {
          image: clay('why', 2),
          title: 'Multiple Applications',
          text: 'Explore applications across selected therapeutic interventions.',
        },
        {
          image: clay('why', 3),
          title: 'Controlled Virtual Experiences',
          text: 'Use simulated environments for structured therapeutic activities.',
        },
        {
          image: clay('why', 4),
          title: 'Technology-Enabled Care',
          text: 'Access VR therapy software through a connected VR headset.',
        },
      ],
    },
    {
      kind: 'process',
      heading: 'GETTING STARTED',
      sentenceCase: true,
      ground: 'alt',
      layout: 'trail',
      action: { label: 'Connect with us', href: `#${FORM_ID}`, style: 'orange' },
      items: [
        { image: clay('start', 1), title: 'Connect', text: 'Tell us about your clinical requirements.' },
        { image: clay('start', 2), title: 'Experience', text: 'Explore MeloVR through a product demonstration.' },
        { image: clay('start', 3), title: 'Set Up', text: 'Get assistance with software deployment and onboarding.' },
        { image: clay('start', 4), title: 'Integrate', text: 'Start incorporating suitable VR experiences into your clinical practice.' },
      ],
    },
    {
      kind: 'faq',
      heading: 'Frequently Asked Questions',
      items: [
        {
          q: 'What is MeloVR?',
          a: 'MeloVR is a VR therapy software solution designed to support mental health professionals with immersive therapeutic experiences.',
        },
        {
          q: 'Does MeloVR replace conventional therapy?',
          a: 'No. It is designed to complement existing therapeutic approaches under professional guidance.',
        },
        {
          q: 'What equipment is required?',
          a: 'A compatible VR headset and an active internet connection are required to access MeloVR.',
        },
        {
          q: 'Can individual practitioners use MeloVR?',
          a: 'Yes. Independent psychiatrists, psychologists and other eligible mental health professionals can explore using MeloVR in their practice.',
        },
        {
          q: 'How can our hospital or clinic get started?',
          a: 'Contact our team to schedule a product demonstration and understand the deployment requirements.',
        },
      ],
    },
  ],
}
