import type { Metadata } from 'next'
import { ComingSoon } from '@/components/site/ComingSoon'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Explore',
  description: 'Coming soon.',
  path: '/explore',
})

export default function ExplorePage() {
  return <ComingSoon />
}
