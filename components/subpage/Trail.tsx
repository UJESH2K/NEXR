'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * A path through four stations, up and down like a walk ("Getting started").
 * The orange line draws itself from 1 to 4 once, when the path comes into view.
 * Without JavaScript or with "reduce motion" the finished path is simply there.
 */
export function Trail({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'done' | 'wait' | 'walk'>('done')

  useEffect(() => {
    const node = root.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (node.getBoundingClientRect().top < window.innerHeight * 0.6) return
    setState('wait')
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState('walk')
        watch.disconnect()
      },
      { threshold: 0.35 },
    )
    watch.observe(node)
    return () => watch.disconnect()
  }, [])

  return (
    <div ref={root} className="sp-trail" data-state={state}>
      {['base', 'done'].map((part) => (
        <svg key={part} className={`sp-trail__line sp-trail__line--${part}`} viewBox="0 0 1000 144" preserveAspectRatio="none" aria-hidden="true">
          <path d="M125 40C210 40 290 104 375 104S540 40 625 40S790 104 875 104" />
        </svg>
      ))}
      <ol className="sp-trail__stops">{children}</ol>
    </div>
  )
}
