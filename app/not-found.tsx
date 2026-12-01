import Link from 'next/link'
import { PageShell } from '@/components/site/PageShell'

/**
 * Next's built-in 404 renders on white, which is jarring inside a dark site.
 * Routing it through PageShell keeps the page dark and gives a way back.
 */
export default function NotFound() {
  return (
    <PageShell
      eyebrow="Subpage 9"
      beatId="nexr"
      image="/models/imgs/art/approach.webp"
      title="Heading 1"
      lede="Text 1"
      closing={false}
      actions={
        <Link href="/explore" className="btn-primary">
          Explore
        </Link>
      }
    >
      <span />
    </PageShell>
  )
}
