'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

/**
 * A list that phones swipe sideways: one item in front, the edge of the next
 * one showing, dots underneath (arrows too, where there is a mouse). From 768px up the controls are gone and the list is laid out exactly
 * as its own class says, so desktop pages do not know this exists.
 */
export function Rail({
  as: Tag = 'ul',
  className,
  count,
  children,
}: {
  as?: 'ul' | 'ol' | 'div'
  className: string
  count: number
  children: ReactNode
}) {
  const list = useRef<HTMLElement | null>(null)
  const [at, setAt] = useState(0)

  const slides = () =>
    Array.from(list.current?.children ?? []).filter((el): el is HTMLElement => el instanceof HTMLElement)

  useEffect(() => {
    const node = list.current
    if (!node) return
    let frame = 0
    const read = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const span = node.scrollWidth - node.clientWidth
        setAt(span > 4 ? Math.round((node.scrollLeft / span) * (count - 1)) : 0)
      })
    }
    node.addEventListener('scroll', read, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      node.removeEventListener('scroll', read)
    }
  }, [count])

  const show = (index: number) => {
    const node = list.current
    const slide = slides()[index]
    if (!node || !slide) return
    node.scrollTo({ left: slide.offsetLeft - parseFloat(getComputedStyle(node).paddingLeft), behavior: 'smooth' })
  }

  return (
    <>
      <Tag
        ref={(node: HTMLElement | null) => {
          list.current = node
        }}
        className={`${className} sp-rail`}
        data-count={count}
      >
        {children}
      </Tag>
      <div className="sp-rail__bar">
        <button type="button" className="btn-round sp-rail__go" aria-label="Previous" disabled={at === 0} onClick={() => show(at - 1)}>
          <ArrowLeft aria-hidden="true" size={18} />
        </button>
        <span className="sp-rail__dots" role="status" aria-label={`${at + 1} / ${count}`}>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} data-on={i === at ? 'true' : undefined} />
          ))}
        </span>
        <button type="button" className="btn-round sp-rail__go" aria-label="Next" disabled={at === count - 1} onClick={() => show(at + 1)}>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </>
  )
}
