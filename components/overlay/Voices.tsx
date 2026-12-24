import Image from 'next/image'
import { Star } from 'lucide-react'
import { Emphasis } from '@/components/ui/Emphasis'
import type { Aside } from '@/lib/sections'

/**
 * "What People Say About Us", set like the reviews of an app store: picture,
 * name, stars, then the words. The list moves up slowly on its own and stops
 * under the pointer or a keyboard focus.
 *
 * Never invent a review. Until real ones are added (lib/sections.ts, beat 06)
 * each card shows `// name`, `// quote` and five empty stars; stars are only
 * filled from a rating somebody really gave.
 */
export function Voices({ aside }: { aside: Extract<Aside, { kind: 'testimonials' }> }) {
  const list = (copy: number) => (
    <ul className="voices__list" aria-hidden={copy > 0}>
      {aside.items.map((item) => (
        <li key={item.from} className="voice">
          <Image src={item.photo} alt="" width={112} height={112} className="voice__photo" />
          <div className="voice__who">
            <p className="voice__name">{item.name ?? '// name'}</p>
            <p className="voice__from">{item.from}</p>
          </div>
          <p className="voice__stars" role={item.stars ? 'img' : undefined} aria-label={item.stars ? `${item.stars} / 5` : undefined}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} aria-hidden="true" data-on={item.stars && n <= item.stars ? 'true' : undefined} />
            ))}
          </p>
          <p className="voice__quote">{item.quote ?? '// quote: one or two short lines'}</p>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="pointer-events-auto">
      <p className="aside-statement">
        <Emphasis>{aside.heading}</Emphasis>
      </p>
      <div className="voices" tabIndex={0} role="group" aria-label={aside.heading}>
        <div className="voices__track">
          {list(0)}
          {list(1)}
        </div>
      </div>
    </div>
  )
}
