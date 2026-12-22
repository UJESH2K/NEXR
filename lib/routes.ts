/**
 * Every page on the site, in one place. Components link through these
 * constants, never with hand-typed paths, so a rename is a one-line change.
 * See docs/ARCHITECTURE.md.
 */
export const ROUTES = {
  home: '/',
  meloworld: '/meloworld',
  melovr: '/melovr',
  corporates: '/for/corporates',
  colleges: '/for/colleges',
  clinics: '/for/clinics',
  about: '/about',
  /** The Let's Connect beat at the end of the home scroll. */
  connect: '/#connect',
} as const

export type RouteKey = keyof typeof ROUTES
