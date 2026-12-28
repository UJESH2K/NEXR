'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/** Pages open at once when they are already here; only a real wait shows this. */
const SHOW_AFTER = 180
/** A click that never leads anywhere must not leave the visitor behind it. */
const GIVE_UP = 12000

/** First screens with the words on the left and the picture on the right. */
const SIDE = ['/for/corporates', '/for/clinics']

/**
 * The outline of the next page while it is on its way.
 *
 * Every page is static and usually fetched before it is clicked, so most
 * visitors never see this. On a slow connection a click would otherwise do
 * nothing visible for a second or more.
 */
export function RouteSkeleton() {
  const pathname = usePathname()
  const [next, setNext] = useState<string | null>(null)

  // Arrived.
  useEffect(() => setNext(null), [pathname])

  useEffect(() => {
    let timer = 0
    const clear = () => {
      window.clearTimeout(timer)
      setNext(null)
    }
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.('a')
      if (!link || !link.href || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const url = new URL(link.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (window.location.pathname === url.pathname) return
        setNext(url.pathname)
        timer = window.setTimeout(clear, GIVE_UP)
      }, SHOW_AFTER)
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', clear)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', clear)
    }
  }, [pathname])

  if (!next || next === pathname) return null

  // The home scene opens with its own line, so the way there looks the same.
  if (next === '/') {
    return (
      <div className="curtain is-driven" role="status" aria-label="Loading NEXR">
        <p className="curtain__word" aria-hidden="true">
          NEXR
        </p>
        <span className="curtain__line" aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className="route-sk" data-side={SIDE.includes(next) || undefined} role="status" aria-label="Loading">
      <div className="route-sk__words" aria-hidden="true">
        <span className="route-sk__title" />
        <span className="route-sk__title route-sk__title--short" />
        <span className="route-sk__line" />
        <span className="route-sk__line route-sk__line--short" />
        <span className="route-sk__button" />
      </div>
      <span className="route-sk__picture" aria-hidden="true" />
    </div>
  )
}
