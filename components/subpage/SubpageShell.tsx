import type { SubpageContent } from '@/lib/content/subpages'
import { Checklist, Closing, Features, Hero, List, Related, Split, Steps, Story } from './Blocks'

/**
 * Lays a sub page out from its blocks (lib/content/subpages.ts), in order.
 * Split blocks alternate sides on their own, so adding one needs no layout
 * decision. See docs/ARCHITECTURE-subpages.md.
 */
export function SubpageShell({ page }: { page: SubpageContent }) {
  let splits = 0
  return (
    <article className="sp-page pointer-events-auto" data-subpage={page.key}>
      {page.blocks.map((block, i) => {
        const key = `${block.kind}-${i}`
        switch (block.kind) {
          case 'hero':
            return <Hero key={key} block={block} name={page.name} />
          case 'story':
            return <Story key={key} block={block} />
          case 'features':
            return <Features key={key} block={block} />
          case 'steps':
            return <Steps key={key} block={block} />
          case 'checklist':
            return <Checklist key={key} block={block} />
          case 'split':
            return <Split key={key} block={block} flip={splits++ % 2 === 1} />
          case 'list':
            return <List key={key} block={block} />
          case 'closing':
            return <Closing key={key} block={block} />
          case 'related':
            return <Related key={key} block={block} />
        }
      })}
    </article>
  )
}
