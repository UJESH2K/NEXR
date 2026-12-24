import { ROUTES } from '../../routes'
import { SUBPAGE_LABELS, clay, cutout, photo, type SubpageContent } from '../subpages'
import { ENVIRONMENTS } from './environments'

/**
 * Words: docs/SCRIPT-melovr.txt.
 * Left out, waiting for a source that supports them (docs/SOURCES.md): "50-60%
 * Anxiety Reduction", "40% Boosted Adherence" and, in the 80% line, "after fewer
 * than 11 sessions". Also left out: the ISO/CDSCO
 * logos, which the script itself marks "subject to verification".
 */
export const MELOVR: SubpageContent = {
  key: 'melovr',
  name: SUBPAGE_LABELS.melovr,
  href: ROUTES.melovr,
  description:
    'MeloVR is a clinician-led Virtual Reality (VR) therapy platform that recreates real-life situations through immersive virtual environments.',
  blocks: [
    {
      // First screen: only what VR therapy is, and what it is made of.
      kind: 'hero',
      layout: 'stage',
      headline: 'VR Therapy to Face Fears and Overcome Real-Life Challenges.',
      action: { label: 'Explore MeloVR', href: '#environments', style: 'orange' },
      image: cutout('session'),
      left: {
        points: [
          { text: 'Real-life scenarios.', image: clay('what', 1) },
          { text: 'Immersive experiences.', image: clay('what', 2) },
          { text: 'Therapist-guided interventions.', image: clay('what', 3) },
        ],
      },
      right: {
        heading: 'What Is VR Therapy?',
        body: [
          'Virtual Reality Therapy (VRT), uses specialised VR headsets to recreate realistic environments associated with fear, anxiety or discomfort.',
        ],
      },
    },
    {
      // Left out here because the page says it again further down: "It allows
      // individuals to experience challenging scenarios..." and "The experiences
      // are selected according to your individual needs..." (NEXR asked for less text).
      kind: 'imagine',
      ground: 'alt',
      start: 'Imagine being able to',
      scenes: [
        { text: 'practise a presentation in front of an audience,', image: photo('see-audience') },
        { text: 'experience a crowded space', image: photo('pov-crowded') },
        { text: 'or work through a situation that makes you anxious', image: photo('pov-heights') },
      ],
      end: '— without having to face it in the real world first.',
      answer: 'That’s what MeloVR makes possible.',
      body: [
        'MeloVR is a clinician-led Virtual Reality (VR) therapy platform that recreates real-life situations through immersive virtual environments.',
        'Through immersive environments, you can experience these challenging situations and practise coping strategies in a safe, controlled setting.',
      ],
    },
    {
      kind: 'icons',
      heading: 'How VR Therapy can help you',
      ground: 'peach',
      items: [
        {
          image: clay('help', 1),
          title: 'Experience without real-world consequences',
          text: 'Explore challenging situations in a controlled virtual environment, with the experience guided by your therapist.',
        },
        {
          image: clay('help', 2),
          title: 'Practise what you learn',
          text: 'Apply coping strategies, relaxation techniques and therapeutic skills within immersive scenarios.',
        },
        {
          image: clay('help', 3),
          title: 'Progress at your own pace',
          text: 'Your therapist can guide the experience and adjust its intensity according to your needs and treatment goals.',
        },
        {
          image: clay('help', 4),
          title: 'Make therapy more experiential',
          text: 'Move beyond imagining a situation. Step into a virtual environment and experience it.',
        },
        {
          image: clay('help', 5),
          title: 'Personalised to your challenges',
          text: 'Explore different environments and scenarios based on individual needs and therapeutic objectives.',
        },
      ],
    },
    ENVIRONMENTS,
    {
      kind: 'tiles',
      heading: 'Who Is MeloVR For?',
      ground: 'alt',
      layout: 'doors',
      columns: 3,
      items: [
        {
          title: SUBPAGE_LABELS.corporates,
          href: ROUTES.corporates,
          text: 'Explore therapist-guided VR experiences as part of workplace mental health programmes, helping employees work through relevant challenges in a structured setting.',
          image: photo('door-corporates'),
        },
        {
          title: SUBPAGE_LABELS.colleges,
          href: ROUTES.colleges,
          text: 'From public speaking to social interactions, MeloVR offers immersive experiences that can help students prepare for situations that can feel overwhelming.',
          image: photo('door-colleges'),
        },
        {
          title: SUBPAGE_LABELS.clinics,
          href: ROUTES.clinics,
          text: 'Use immersive virtual environments to guide exposure-based interventions, practise coping strategies, relaxation techniques and support individuals in working towards their therapeutic goals.',
          image: photo('door-clinics'),
        },
      ],
    },
    {
      kind: 'stats',
      heading: 'Why VR Therapy',
      // The script's "50-60% Anxiety Reduction" and "40% Boosted Adherence" are
      // not in the papers it links to. Boxes one and two show what research did
      // measure on the same two subjects. See docs/SOURCES.md.
      items: [
        {
          value: '50%',
          title: 'PTSD symptom reduction',
          text: 'Average drop in symptom scores among 20 service members who completed VR exposure therapy',
          source: 'McLay et al., 2012',
          href: 'https://apps.dtic.mil/sti/pdfs/ADA571733.pdf',
        },
        {
          value: '76%',
          title: 'Chose VR',
          text: 'of 150 people with phobias preferred VR exposure. 3% refused it, against 27% for real-life exposure',
          source: 'Garcia-Palacios et al., 2007',
          href: 'https://pubmed.ncbi.nlm.nih.gov/17927544/',
        },
        {
          value: '80%',
          title: 'Recovery rate',
          text: '16 out of 20 service members no longer met PTSD criteria after an average of just under 11 sessions',
          source: 'Rizzo et al., 2010',
          href: 'https://pubmed.ncbi.nlm.nih.gov/20955333/',
        },
      ],
      note: {
        text: 'Recent studies show that VR exposure therapy works as well as traditional in-person exposure for treating PTSD and anxiety disorders, with greater control over each step of the process.',
        sources: [
          { label: 'Carl et al., 2019', href: 'https://pubmed.ncbi.nlm.nih.gov/30287083/' },
          { label: 'Morina et al., 2021', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10106288/' },
        ],
      },
    },
    {
      kind: 'notice',
      heading: 'Important Information',
      text: 'MeloVR is designed to be used under the guidance and supervision of a trained mental health professional. It is not intended for independent or unsupervised therapeutic use.',
    },
  ],
}
