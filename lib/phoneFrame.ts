/**
 * The phone frame of the home scene (below 1024px, portrait): the figure on
 * top, the words below, and the line between them at the same height in every
 * section. CSS has the same formula as `--phone-top` in app/home-scene.css;
 * CameraRig uses this one to keep the figure exactly inside her part.
 */
export const PHONE_COPY_HEIGHT = 372
export const PHONE_MIN_TOP = 0.36
/** Bottom of the header row, in px: nothing of the figure goes above it. */
export const PHONE_HEADER = 70

export const phoneCopyTop = (height: number) => Math.max(height * PHONE_MIN_TOP, height - PHONE_COPY_HEIGHT)
