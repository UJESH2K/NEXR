'use client'

import Link from 'next/link'
import { Building2, GraduationCap, HeartHandshake } from 'lucide-react'
import { Emphasis } from '@/components/ui/Emphasis'
import { GoldIcon } from '@/components/ui/GoldIcon'
import { useTouchScene } from '@/lib/touchScene'
import type { Audience } from '@/lib/sections'
import { Arrow } from './BeatAside'

/**
 * "Who Can Benefit from NEXR?" uses both sides of the frame: the three
 * audiences on the left, and on the right what we say to the chosen one, with
 * the site's standard button to its page.
 *
 * With a mouse, pointing at an audience shows it and a click opens its page.
 * Under a finger, a tap shows it and the button opens the page.
 */
const ICONS = { corporate: Building2, education: GraduationCap, therapist: HeartHandshake }

export function AudienceList({ items, at, pick }: { items: Audience[]; at: number; pick: (index: number) => void }) {
  const touch = useTouchScene()
  return (
    <ul className="who">
      {items.map((item, i) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="who__item"
            data-on={i === at ? 'true' : 'false'}
            aria-describedby={`who-${i}`}
            onPointerEnter={(event) => event.pointerType === 'mouse' && pick(i)}
            onFocus={() => pick(i)}
            onClick={(event) => {
              if (!touch) return
              event.preventDefault()
              pick(i)
            }}
          >
            <GoldIcon icon={ICONS[item.icon]} />
            <span className="who__name">{item.title}</span>
            <Arrow />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function AudiencePanel({ items, at }: { items: Audience[]; at: number }) {
  return (
    // All three are laid in one grid cell, so the frame never jumps in height.
    <div className="who-panel">
      {items.map((item, i) => (
        <div key={item.href} id={`who-${i}`} className="who-panel__one" data-on={i === at ? 'true' : 'false'}>
          <p className="aside-statement">
            <Emphasis>{item.question}</Emphasis>
          </p>
          <p className="aside-body">
            <Emphasis>{item.body}</Emphasis>
          </p>
          <Link href={item.href} className="scene-btn who-panel__go">
            {item.title}
            <Arrow />
          </Link>
        </div>
      ))}
    </div>
  )
}
