'use client'

import { usePathname } from 'next/navigation'
import { Melo } from '@/components/melo/Melo'
import { isLightRoute } from '@/lib/content/subpages'

/**
 * Melo, on every page that is not the scene. On the scene she is the figure
 * in the middle of the room; she has nothing to guide anyone through until
 * they have left it.
 */
export function SiteGuide() {
  const pathname = usePathname()
  if (pathname === '/') return null
  // The light sub pages have Melo peeking from the hero instead, and the
  // guide's dark card and its own lines do not belong to their script.
  if (isLightRoute(pathname)) return null
  return <Melo />
}
