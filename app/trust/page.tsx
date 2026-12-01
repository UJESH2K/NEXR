import type { Metadata } from 'next'
import { ComingSoon } from '@/components/site/ComingSoon'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Built on Trust',
  description: 'Coming soon.',
  path: '/trust',
})

export default function TrustPage() {
  return <ComingSoon />
}
