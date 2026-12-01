import type { Metadata } from 'next'
import { ComingSoon } from '@/components/site/ComingSoon'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Our Approach',
  description: 'Coming soon.',
  path: '/approach',
})

export default function ApproachPage() {
  return <ComingSoon />
}
