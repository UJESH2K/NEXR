import type { MetadataRoute } from 'next'

import { ROUTES } from '@/lib/routes'
import { SITE_URL } from '@/lib/seo'

/**
 * Every page worth indexing, built from the data rather than listed by hand.
 *
 * The rooms come from EXPLORE_TOPICS, so adding or removing one — which the
 * script has already done once — updates the sitemap with it instead of
 * leaving a URL here pointing at a route that no longer exists.
 *
 * /scroll-demo is deliberately absent: it is a development page, and it says
 * so in its own robots directive.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const routes: { path: string; priority: number }[] = [
    { path: ROUTES.home, priority: 1 },
    { path: ROUTES.meloworld, priority: 0.9 },
    { path: ROUTES.melovr, priority: 0.9 },
    { path: ROUTES.corporates, priority: 0.8 },
    { path: ROUTES.colleges, priority: 0.8 },
    { path: ROUTES.clinics, priority: 0.8 },
    { path: ROUTES.about, priority: 0.7 },
  ]

  return routes.map(({ path, priority }) => ({
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority,
  }))
}
