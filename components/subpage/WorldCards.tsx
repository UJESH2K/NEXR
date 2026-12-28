'use client'

import { whole } from '@/components/ui/Emphasis'
import Image from 'next/image'
import { Skeleton } from '@/components/ui/Skeleton'
import type { PointerEvent, ReactNode } from 'react'

/**
 * "Explore MeloWorld": every card is a place inside the world, filled edge to
 * edge, with the words in the quiet part of the picture. Under a mouse the
 * picture moves a little against the pointer, like looking through a window.
 * Two CSS variables do it, so nothing re-renders.
 * `sky` is the colour of the picture's upper part: the picture fades into it,
 * so the words never stand on a face or a roof.
 */
function look(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  card.style.setProperty('--px', (0.5 - (event.clientX - box.left) / box.width).toFixed(3))
  card.style.setProperty('--py', (0.5 - (event.clientY - box.top) / box.height).toFixed(3))
}

function rest(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty('--px', '0')
  event.currentTarget.style.setProperty('--py', '0')
}

export function WorldCard({ title, text, src, focus, wide, words = 'light', sky }: {
  title: string
  text: ReactNode
  src?: string
  focus?: string
  wide?: boolean
  words?: 'dark' | 'light'
  sky?: string
}) {
  return (
    <article className="world-card" data-words={words} data-wide={wide || undefined} style={{ backgroundColor: sky }} onPointerMove={look} onPointerLeave={rest}>
      {src ? <Skeleton /> : null}
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={`(min-width: 1024px) ${wide ? 48 : 25}vw, 92vw`}
          style={{ objectPosition: focus }}
          className="world-card__pic"
        />
      ) : null}
      <h3 className="world-card__title">{whole(title)}</h3>
      <p className="world-card__text">{text}</p>
    </article>
  )
}
