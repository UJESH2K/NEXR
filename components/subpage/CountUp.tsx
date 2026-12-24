'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '@/lib/useReducedMotion'

/** A figure that counts up once, when it comes into view. The server renders the final figure. */
export function CountUp({ value }: { value: string }) {
  const node = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = node.current
    const [, before, digits, after] = value.match(/^(\D*)([\d.]+)(.*)$/) ?? []
    if (!el || !digits || reduced) return
    const places = digits.split('.')[1]?.length ?? 0
    const state = { n: 0 }
    let tween: gsap.core.Tween | undefined
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        tween = gsap.to(state, {
          n: Number(digits),
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = `${before}${state.n.toFixed(places)}${after}`
          },
          onComplete: () => {
            el.textContent = value
          },
        })
      },
      { threshold: 0.6 },
    )
    seen.observe(el)
    return () => {
      seen.disconnect()
      tween?.kill()
      el.textContent = value
    }
  }, [value, reduced])
  return <span ref={node}>{value}</span>
}
