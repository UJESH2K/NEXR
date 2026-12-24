'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { RIBBON } from '@/lib/content/ribbon'
import { useReducedMotion } from '@/lib/useReducedMotion'

/** Pixels per second when nobody scrolls, and how much a scroll pushes it. */
const DRIFT = 26
const PUSH = 0.55
/** Copies of the line: enough to cover a wide screen twice. */
const COPIES = 8

/**
 * The thin orange line above the footer, on every page. The words flow with
 * the scroll: down moves them one way, up the other; left alone they drift.
 */
export function Ribbon() {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const node = track.current
    if (!node || !root.current || reduced) return
    let x = 0
    let y = window.scrollY
    let sign = 1
    let near = false
    // Measured once per size, not per frame.
    let width = 1
    const size = new ResizeObserver(() => {
      width = (node.scrollWidth || 1) / COPIES
    })
    size.observe(node)
    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      y = window.scrollY
    })
    seen.observe(root.current)
    const tick = (_: number, ms: number) => {
      if (!near) return
      const moved = window.scrollY - y
      y = window.scrollY
      if (Math.abs(moved) > 0.5) sign = Math.sign(moved)
      x = (x + (sign * DRIFT * Math.min(ms, 60)) / 1000 + moved * PUSH) % width
      node.style.transform = `translate3d(${-(x < 0 ? x + width : x)}px, 0, 0)`
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      size.disconnect()
      seen.disconnect()
    }
  }, [reduced])

  return (
    <div ref={root} className="ribbon">
      <p className="sr-only">{RIBBON}</p>
      <div ref={track} className="ribbon__track" aria-hidden="true">
        {Array.from({ length: COPIES }, (_, i) => (
          <span key={i}>
            {RIBBON.split(' ').map((word) => (
              <b key={word}>{word}</b>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
