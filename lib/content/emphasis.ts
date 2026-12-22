/**
 * Which words stand out in the LEFT column of the scrolling home page. The
 * right column and all other pages stay plain.
 *
 *   1. Our names (NEXR, MeloWorld, MeloVR): orange and bold, every time.
 *   2. The main idea of a text: ONE phrase per headline or paragraph, quieter.
 *
 * To change what is lifted, edit this list. The first phrase found in a text
 * wins. A phrase must be written exactly as in lib/sections.ts.
 */
export const KEY_PHRASES: string[] = [
  'easy to open up', // 1, first paragraph
  'immersive VR technology', // 1, second paragraph
  'Mental health support', // 1, headline
  'privacy', // 2, tagline
  'VR therapy', // 3, tagline
  'Mental Health Support', // 6, headline
  'innovative approach', // 6, paragraph
]
