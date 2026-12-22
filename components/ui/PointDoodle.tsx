import type { PointDoodleName } from '@/lib/sections'

/**
 * Line drawings for the rows of "What Makes NEXR Different?" and "Let's Connect". Same hand as
 * AudienceDoodle: one stroke, round caps, slightly uneven curves. Each drawing
 * says what its point says, so the list can be read at a glance.
 *
 * pathLength="1" lets the CSS draw every stroke in the same time.
 */
const PATHS: Record<PointDoodleName, string[]> = {
  // one person, and everything drawn around them
  individual: [
    'M32 17 Q39 17 39 24 Q39 31.500 32 31.500 Q25 31.500 25 24 Q25 17 32 17 Z',
    'M19.500 47 Q20 36 32 36 Q44 36 44.500 47',
    'M41 6.500 Q58 13 59 31 Q59 50 42 57.500',
    'M23 57.500 Q6 51 5 33 Q5 14 22 6.500',
  ],
  // a speech bubble with a keyhole: private, so you can talk
  privacy: [
    'M12 9 L52 8.500 Q58 9 58 15 L58.500 38 Q58 44 52 44 L31 44.500 L19 56 L20 44.500 L12 44 Q6 44 6 38 L5.500 15 Q6 9 12 9 Z',
    'M32 17.500 Q37 18 37 22.500 Q37 25.500 34.500 27 L36.500 35 L27.500 35 L29.500 27 Q27 25.500 27 22.500 Q27 18 32 17.500 Z',
  ],
  // a headset with something happening around it
  immersive: [
    'M11 26 Q11 21 16 21 L48 20.500 Q53 21 53 26 L53.500 41 Q53 46 48 46 L40 46 Q37 46 35.500 43 Q32 37.500 28.500 43 Q27 46 24 46 L16 46.500 Q11 46 11 41 Z',
    'M11 29 Q4 30 4 34 Q4 38 11 39',
    'M53 29 Q60 30 60 34 Q60 38 53 39',
    'M32 5 L32 13 M17 8 L20 14 M47 8 L44 14',
    'M20 29 L27 28.500',
  ],
  // a home with a heart in it
  mail: [
    'M10 15 L53.500 14.500 Q57 15 57 18.500 L57.500 46 Q57 49.500 53.500 49.500 L10.500 50 Q7 49.500 7 46 L6.500 18.500 Q7 15 10 15 Z',
    'M8.500 18 L30 34.500 Q32 36 34 34.500 L55.500 17.500',
  ],
  phone: [
    'M21 7 L43.500 6.500 Q47 7 47 10.500 L47.500 53.500 Q47 57 43.500 57 L20.500 57.500 Q17 57 17 53.500 L16.500 10.500 Q17 7 21 7 Z',
    'M28 13 L36.500 12.800',
    'M29.500 50 L35 49.800',
  ],
  place: [
    'M32 58 Q13 38 13.500 25 Q15 7.500 32 7 Q49.500 7.500 50.500 25 Q50.500 38 32 58 Z',
    'M32 18 Q39 18.500 39 25 Q38.500 32 32 32 Q25 31.500 25 25 Q25.500 18.500 32 18 Z',
  ],
  everyday: [
    'M6 31 L32 8 L58 31',
    'M13 26 L13.500 55 L51 55.500 L51 26',
    'M32 47 Q20 39.500 21.500 32.500 Q23 27.500 28 28.500 Q31 29.500 32 33 Q33 29.500 36 28.500 Q41 27.500 42.500 32.500 Q44 39.500 32 47 Z',
  ],
}

export function PointDoodle({ name }: { name: PointDoodleName }) {
  return (
    <svg viewBox="0 0 64 64" className="point__doodle" aria-hidden="true">
      {PATHS[name].map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
    </svg>
  )
}
