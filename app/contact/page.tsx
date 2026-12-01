import type { Metadata } from 'next'
import { ComingSoon } from '@/components/site/ComingSoon'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Book A Demo',
  description: 'Coming soon.',
  path: '/contact',
})

export default function ContactPage() {
  return <ComingSoon />
}
