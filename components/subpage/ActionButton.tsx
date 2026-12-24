'use client'

import Link from 'next/link'
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { Action } from '@/lib/content/subpages'
import { useScrollApi } from '@/lib/ScrollProvider'
import { glideTo } from '@/lib/glideTo'

/**
 * The site's buttons, the same classes as the home scene (app/home-scene.css):
 *   solid  `.scene-btn .scene-btn--dark`  black, cream label
 *   orange `.scene-btn`                   orange, dark label
 *   link   `.btn-link`                    dark text, orange underline on hover
 * (Sub-page hover/focus adjustments for a cream ground: globals.css → SUB PAGES v3.)
 *
 * An `href` of `#id` scrolls to that element on this page (through Lenis when
 * it is running) and moves keyboard focus to its first control.
 */
export function ActionButton({ action }: { action: Action }) {
  const { lenis } = useScrollApi()
  const cls =
    action.style === 'link'
      ? 'btn-link'
      : `scene-btn${action.style === 'solid' ? ' scene-btn--dark' : ''}`

  // Down: further down this page. Right: another page.
  const here = action.href.startsWith('#')
  const Icon = here ? ArrowDown : ArrowRight

  const inner =
    action.style === 'link' ? (
      <>
        {action.href === '/' ? <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" /> : null}
        <span>{action.label}</span>
      </>
    ) : (
      <>
        {action.label}
        <Icon aria-hidden="true" size={17} strokeWidth={2} className={`scene-btn__arrow${here ? ' scene-btn__arrow--down' : ''}`} />
      </>
    )

  if (here) {
    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
      const target = document.querySelector<HTMLElement>(action.href)
      if (!target) return
      event.preventDefault()
      glideTo(target, lenis)
    }
    return (
      <a href={action.href} onClick={onClick} className={cls}>
        {inner}
      </a>
    )
  }

  return (
    <Link href={action.href} className={cls}>
      {inner}
    </Link>
  )
}
