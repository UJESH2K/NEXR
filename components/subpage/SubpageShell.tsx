import type { SubpageContent } from '@/lib/content/subpages'
import {
  Checklist, Columns, Faq, Hero, Icons, Imagine, Invite, Missing, Notice, Process, Related, Stats, Steps, Thoughts, Tiles, Welcome,
} from './Blocks'
import { ConnectSection } from './ConnectSection'

/**
 * Lays a sub page out from its blocks (lib/content/pages), in order, and ends
 * it with the contact form. See docs/ARCHITECTURE-subpages.md.
 */
export function SubpageShell({ page }: { page: SubpageContent }) {
  return (
    <article className="sp-page pointer-events-auto" data-subpage={page.key}>
      {page.blocks.map((block, i) => {
        const key = `${block.kind}-${i}`
        switch (block.kind) {
          case 'hero':
            return <Hero key={key} block={block} />
          case 'welcome':
            return <Welcome key={key} block={block} />
          case 'columns':
            return <Columns key={key} block={block} />
          case 'tiles':
            return <Tiles key={key} block={block} />
          case 'thoughts':
            return <Thoughts key={key} block={block} />
          case 'imagine':
            return <Imagine key={key} block={block} />
          case 'icons':
            return <Icons key={key} block={block} />
          case 'process':
            return <Process key={key} block={block} />
          case 'steps':
            return <Steps key={key} block={block} />
          case 'checklist':
            return <Checklist key={key} block={block} />
          case 'stats':
            return <Stats key={key} block={block} />
          case 'missing':
            return <Missing key={key} block={block} />
          case 'faq':
            return <Faq key={key} block={block} />
          case 'notice':
            return <Notice key={key} block={block} />
          case 'invite':
            return <Invite key={key} block={block} />
          case 'related':
            return <Related key={key} block={block} />
        }
      })}
      <ConnectSection role={page.role} />
    </article>
  )
}
