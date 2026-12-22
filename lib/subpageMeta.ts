import type { Metadata } from 'next'

import type { SubpageContent } from './content/subpages'
import { pageMeta } from './seo'

/** Title is the page name; the description is the page's own script line. */
export function subpageMeta(page: SubpageContent): Metadata {
  return pageMeta({ title: page.name, description: page.description, path: page.href })
}
