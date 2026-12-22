import { SECTION_COUNT } from './sections'
import { SECTION_REST_POINT } from './scrollStore'

/**
 * How much of the scene the track covers, in beats. The last beat only needs to
 * reach its rest point and a little more; the page's footer follows directly
 * after, so one more scroll brings it up over the scene.
 */
export const SCENE_BEATS = SECTION_COUNT - 1 + SECTION_REST_POINT + 0.1

/** Scroll distance of the scene itself (the footer below it is not part of it). */
export function sceneSpan() {
  const track = document.getElementById('home-track')
  return track ? track.offsetHeight - window.innerHeight : 0
}

/** Document offset at which a beat rests. */
export const beatOffset = (index: number) => ((index + SECTION_REST_POINT) / SCENE_BEATS) * sceneSpan()
