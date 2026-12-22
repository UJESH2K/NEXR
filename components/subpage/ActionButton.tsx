'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { Action } from '@/lib/content/subpages'
import { useScrollApi } from '@/lib/ScrollProvider'

/**
 * The site's buttons, the same classes as the home scene (app/home-scene.css):
 *   solid  `.scene-btn .scene-btn--dark`  black, cream label
 *   orange `.scene-btn`                   orange, dark label
 *   link   `.btn-link`                    dark text, orange underline on hover
 * (Sub-page hover/focus adjustments for a cream ground: globals.css → SUB PAGES v3.)
 *
 * An `href` of `#id` scrolls to that element on this page (through Lenis when
 * it is running) and moves keyboard focus to its first control, so "Get
 * started" lands the reader on the buttons it points at.
 */
export function ActionButton({ action }: { action: Action }) {
  const { lenis } = useScrollApi()
  const cls =
    action.style === 'link'
      ? 'btn-link'
      : `scene-btn${action.style === 'solid' ? ' scene-btn--dark' : ''}`

  const inner =
    action.style === 'link' ? (
      <>
        {action.href === '/' ? <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" /> : null}
        <span>{action.label}</span>
      </>
    ) : (
      <>
        {action.label}
        <ArrowRight aria-hidden="true" size={17} strokeWidth={2} className="scene-btn__arrow" />
      </>
    )

  if (action.href.startsWith('#')) {
    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
      const target = document.querySelector<HTMLElement>(action.href)
      if (!target) return
      event.preventDefault()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const offset = -Math.round(window.innerHeight * 0.35)
      if (lenis) lenis.scrollTo(target, { offset, immediate: reduce })
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      target.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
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
