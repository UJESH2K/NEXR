/**
 * Which words stand out on the site. Two levels, the same on every page:
 *
 *   1. Our names (NEXR, MeloWorld, MeloVR): orange and bold, every time.
 *   2. The main idea of a text: ONE phrase per headline or paragraph, quieter.
 *
 * To change what is lifted, edit this list. The first phrase found in a text
 * wins, so specific ones come first and general ones last. A phrase must be
 * written exactly as in the text; phrases found nowhere do nothing.
 */
export const KEY_PHRASES: string[] = [
  // home
  'easy to open up',
  'immersive VR technology',
  'approachable and engaging',
  'without revealing your identity',
  'without any fear of being judged',
  'VR therapy',
  'virtual reality therapy',
  'build confidence',
  'innovative approach',
  // audiences
  'feel comfortable',
  'mental wellbeing',
  'A student\u2019s wellbeing',
  "A student's wellbeing",
  'therapeutic approach',
  'immersive technology',
  // MeloWorld
  'safe virtual space',
  'no one',
  'might judge you',
  'judgment-free space',
  'heard, supported and connected',
  // general, last
  'privacy',
  'Mental health support',
  'Mental Health Support',
  'mental health support',
]
