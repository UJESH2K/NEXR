/**
 * Which words stand out on the site. Three levels, the same on every page:
 *
 *   1. Our names (NEXR, MeloWorld, MeloVR): orange and bold, every time.
 *   2. VR and VR therapy: in MeloVR's rust brown, in headings (components/ui/Emphasis.tsx).
 *   3. The main idea of a text: ONE phrase per headline or paragraph, quieter.
 *
 * To change what is lifted, edit this list. The first phrase found in a text
 * wins, so specific ones come first and general ones last. A phrase must be
 * written exactly as in the text; phrases found nowhere do nothing.
 */
export const KEY_PHRASES: string[] = [
  // home
  'space to be yourself',
  'easy to open up',
  'approachable and engaging',
  'without revealing your identity',
  'without any fear of being judged',
  'build confidence',
  'innovative approach',
  'Unique Lens',
  // audiences
  'feel comfortable',
  'mental wellbeing',
  'A student\u2019s wellbeing',
  'therapeutic approach',
  // MeloWorld
  'Be Yourself without Judgement',
  'judged or misunderstood',
  'freely express yourself',
  "You're not alone",
  'connect with real people through avatars',
  'supportive community',
  'Your Journey',
  'heard, supported, and connected',
  // MeloVR
  'Immersive experiences',
  'Who Is',
  'safe, controlled setting',
  'coping strategies',
  // employers
  'actually use',
  'never ask for it',
  'cost you',
  'beyond numbers',
  'Better Wellbeing',
  'Beyond Traditional Programmes',
  'afraid to be seen',
  'drop off',
  'we work',
  'Supportive Workplace',
  // therapists
  'Clinician-led',
  'Therapeutic',
  'Asked Questions',
  'respects your privacy',
  'bridge these gaps',
  // general, last
  'privacy',
  'Mental health support',
  'mental health support',
]
