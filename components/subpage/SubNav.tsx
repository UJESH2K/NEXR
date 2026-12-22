'use client'

import Link from 'next/link'

/**
 * The header's route list on the sub pages: every route inside one solid
 * black pill (#120a05, the home navigator's colour), cream words, the current
 * page in an orange fill with dark text. Shown from 1280px; below that the
 * menu button carries the routes, as on the home scene.
 */
export function SubNav({ items, pathname }: { items: { label: string; href: string }[]; pathname: string }) {
  return (
    <nav aria-label="Primary" className="sp-nav">
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className="sp-nav__link"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
