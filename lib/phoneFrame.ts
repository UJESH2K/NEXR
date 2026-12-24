/**
 * The phone frame of the home scene (below 1024px, portrait): the whole figure
 * on top, from her raised hand to her boots, and the words below.
 *
 * Nothing here is written for one phone. StoryOverlay measures how much height
 * the longest section's words need on this screen and hands it to
 * `measurePhone`; the figure gets everything that is left. The line between the
 * two is the same in all seven sections. It is written to `--phone-top` for the
 * CSS and read from `phoneFrame.top` by the camera.
 */

/** Bottom of the header row, in px: nothing of the figure goes above it. */
export const PHONE_HEADER = 66
/** Air between the ground under her feet and the first line of words. */
const GROUND_GAP = 14
/** The figure never gets less than this share of the screen. */
const MIN_TOP = 0.33

/** World heights on the figure: top of her hair, her raised hand, the ground she stands on. */
export const HEAD_Y = 18.6
export const HAND_Y = 22.6
export const GROUND_Y = -16.2
/** The widest pose, arm out, in world units. */
export const SPAN = 32

/** Until the words are measured: about right on every phone. */
export const phoneFrame = { top: 0 }
export const phoneTopGuess = (height: number) => Math.max(height * MIN_TOP, height - 372)

/** `words`: the tallest section's natural height, bottom margin included. */
export function measurePhone(width: number, height: number, words: number) {
  // The largest she can be before her arms leave the sides of the screen.
  const fullest = PHONE_HEADER + (HAND_Y - GROUND_Y) * (width / SPAN) + GROUND_GAP
  phoneFrame.top = Math.round(Math.max(height * MIN_TOP, Math.min(height - words, fullest)))
  return phoneFrame.top
}

/** Camera distance and look height for a section, `reach` being its highest point. */
export function phoneFraming(width: number, height: number, reach: number, fovDeg: number) {
  const top = phoneFrame.top || phoneTopGuess(height)
  const ground = top - GROUND_GAP
  const scale = Math.max(Math.min((ground - PHONE_HEADER) / (reach - GROUND_Y), width / SPAN), 3)
  const view = 2 * Math.tan((fovDeg * Math.PI) / 360)
  return { radius: height / (scale * view), lookY: GROUND_Y + (ground - height / 2) / scale }
}
