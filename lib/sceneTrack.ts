/**
 * The home scene is not tied to the page's scroll position: SceneSteps moves
 * it, and registers itself here so the navigator, links to "/#beat" and the
 * way back from a sub page can ask for a section. Null when the scene is not
 * on screen (sub pages, the version without 3D).
 */
export const sceneDriver: { goTo: ((index: number, immediate?: boolean) => void) | null } = { goTo: null }
