import type { CSSProperties } from 'react'
import { PointDoodle } from '@/components/ui/PointDoodle'
import { COMPANY } from '@/lib/content/company'

/**
 * Under "Let's Connect", from 1024px up: the direct ways to reach us, set as
 * the same drawing-and-text rows as "What Makes NEXR Different?" so the last
 * beat looks like the others. On phones the form needs the room.
 */
export function ConnectDetails() {
  const rows = [
    { doodle: 'mail', text: COMPANY.email, href: `mailto:${COMPANY.email}` },
    { doodle: 'phone', text: COMPANY.phone, href: COMPANY.phoneHref },
    { doodle: 'place', text: COMPANY.office },
  ] as const
  return (
    <ul className="ways">
      {rows.map((row, i) => (
        <li key={row.doodle} className="point" style={{ '--i': i } as CSSProperties}>
          <PointDoodle name={row.doodle} />
          <p className="point__text">
            {'href' in row ? (
              <a href={row.href} className="ways__link">
                {row.text}
              </a>
            ) : (
              <span className="ways__place">{row.text}</span>
            )}
          </p>
        </li>
      ))}
    </ul>
  )
}
