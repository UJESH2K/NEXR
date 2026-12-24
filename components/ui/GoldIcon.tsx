import { useId } from 'react'
import type { LucideIcon } from 'lucide-react'

/**
 * An icon drawn in brand gold: light gold to orange, corner to corner. One set
 * (lucide), one stroke, one gradient, wherever the site needs a small picture.
 * `.gold` (globals.css) puts it on its dark round ground.
 */
export function GoldIcon({ icon: Icon, className = '' }: { icon: LucideIcon; className?: string }) {
  const id = `gold${useId().replace(/\W/g, '')}`
  return (
    <span className={`gold ${className}`} aria-hidden="true">
      <Icon strokeWidth={1.6} stroke={`url(#${id})`}>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="21" y2="22">
          <stop offset="0" stopColor="var(--gold-1)" />
          <stop offset="0.5" stopColor="var(--gold-2)" />
          <stop offset="1" stopColor="var(--gold-3)" />
        </linearGradient>
      </Icon>
    </span>
  )
}
