import type Lenis from 'lenis'

/**
 * Scroll a page to one of its parts and move keyboard focus there. A part that
 * is a screen of its own lands at the top; a small one (a row of buttons)
 * lands in the middle.
 */
export function glideTo(target: HTMLElement, lenis: Lenis | null) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = target.offsetHeight < window.innerHeight * 0.5
  const offset = small ? -Math.round(window.innerHeight * 0.4) : 0
  const top = target.getBoundingClientRect().top + window.scrollY + offset
  if (lenis) lenis.scrollTo(top, { duration: 1.4, immediate: reduce })
  else window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
  target.querySelector<HTMLElement>('a, button, input')?.focus({ preventScroll: true })
}
