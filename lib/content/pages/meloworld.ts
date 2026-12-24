import { ROUTES } from '../../routes'
import { FORM_ID, SUBPAGE_LABELS, avatarHead, cutout, face, person, step, world, type SubpageContent } from '../subpages'

/** Words: docs/SCRIPT-meloworld.txt (the document as it was on 24 Dec 2026). */
export const MELOWORLD: SubpageContent = {
  key: 'meloworld',
  name: SUBPAGE_LABELS.meloworld,
  href: ROUTES.meloworld,
  description:
    'Welcome to MeloWorld, an inclusive, safe virtual space where you can connect with real people through avatars without revealing your real-world identity to other users.',
  blocks: [
    {
      kind: 'hero',
      layout: 'world',
      headline: 'A Safe Space to Connect, Express, and Be Yourself without Judgement.',
      action: { label: 'Get started', href: `#${FORM_ID}`, style: 'orange' },
      image: cutout('phone'),
      island: cutout('island'),
      left: {
        lead: 'Ever felt lonely despite being surrounded by people, or hesitated to share your worries for fear of being judged or misunderstood?',
      },
      right: {
        lead: 'Imagine having a safe, judgment-free space where you can freely express yourself, anytime and anywhere.',
      },
    },
    {
      kind: 'welcome',
      heading: "You're not alone. We hear you.",
      body: [
        'Welcome to MeloWorld, an inclusive, safe virtual space where you can connect with real people through avatars without revealing your real-world identity to other users.',
        "Share what's on your mind, find a supportive community, and access guidance from trained professionals, anytime and anywhere.",
      ],
      note: 'Your privacy matters to us, and we take it seriously.',
      faces: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ photo: face(n), avatar: avatarHead(n) })),
    },
    {
      kind: 'tiles',
      heading: 'Explore MeloWorld',
      layout: 'worlds',
      columns: 4,
      // Each card is a different place and time of day in MeloWorld.
      items: [
        {
          title: 'Your Avatar, Your Identity',
          text: 'Join with an avatar to feel safer to open up and share',
          image: world('avatars'),
          sky: '#f9dbc5',
          focus: '100% 60%',
          wide: true,
          words: 'dark',
        },
        {
          title: 'Support, Anytime',
          text: 'Access the space and support anytime you need',
          image: world('night'),
          sky: '#17294a',
          focus: '50% 100%',
        },
        {
          title: 'Guided Group & One-on-One sessions',
          text: 'Insight-led mental health resources by trained professionals',
          image: world('forest'),
          sky: '#36472a',
          focus: '50% 100%',
        },
        {
          title: 'Fun Meets Wellbeing',
          text: 'A variety of gamified activities that turn support into an engaging experience',
          image: world('games'),
          sky: '#1a657e',
          focus: '50% 100%',
        },
        {
          title: 'Personalised Privacy Bubbles',
          text: 'Choose who you invite for deep, honest talks.',
          image: world('dusk'),
          sky: '#6b577a',
          focus: '50% 100%',
        },
        {
          title: 'No Language Barriers',
          text: 'Connect with peers who speak your language',
          image: world('square'),
          sky: '#40435b',
          focus: '100% 70%',
          wide: true,
        },
      ],
    },
    {
      kind: 'steps',
      heading: 'Your Journey Starts Here',
      steps: [
        { label: 'Download the app', image: step('download') },
        { label: 'login with credentials', image: step('login') },
        { label: 'Create your Avatar', image: step('avatar') },
        { label: 'Start your journey', image: step('journey') },
      ],
      note: 'Available on iOS and Android',
      video: { title: 'MeloWorld', youtubeId: '', todo: '// MeloWorld intro video' },
      action: { label: 'Get started', href: `#${FORM_ID}`, style: 'orange' },
    },
    {
      kind: 'checklist',
      heading: 'Still wondering if MeloWorld is the right step for you?',
      // Four of the script's six: the doc's own comments mark the other two
      // ("a safe space to share, listen and feel heard", "people who
      // understand what you're going through") as repeats.
      items: [
        'Do you wish you had someone to talk to without worrying about being judged?',
        'Do you feel more comfortable opening up anonymously?',
        'Would you like access to mental health support and guidance from trained professionals?',
        "Would you like a safe space to talk about what's on your mind, whenever you need it?",
      ],
      outro: 'If you answered yes to any of these, MeloWorld is here for you.',
      outroBody: 'Take the first step towards feeling heard, supported, and connected.',
      people: [person(5), person(2), person(6), person(3)],
      action: { label: 'Get started', href: `#${FORM_ID}`, style: 'orange' },
    },
  ],
}
