'use client'

import Image from 'next/image'
import { Skeleton } from '@/components/ui/Skeleton'
import { Eye } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const STAY = 6000 // ms, also `--stay` in app/subpages.css

type Scene = { text: string; src?: string; focus?: string }

/**
 * "Imagine being able to...": the sentence on top, a headset under it, and in
 * the headset the thing the sentence is talking about. The words and the view
 * move on together, slowly. The three situations are buttons; choosing one stops that and stays there.
 * Nothing on the page moves or changes size.
 */
export function Lens({ start, scenes, end }: { start: string; scenes: Scene[]; end: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(false)
  const [chosen, setChosen] = useState(false)
  const playing = seen && !chosen

  useEffect(() => {
    const node = root.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 })
    watch.observe(node)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setAt((now) => (now + 1) % scenes.length), STAY)
    return () => clearTimeout(timer)
  }, [playing, at, scenes.length])

  const choose = (index: number) => {
    setAt(index)
    setChosen(true)
  }

  return (
    <div ref={root} className="sp-lens" data-playing={playing ? 'true' : undefined}>
      <div className="sp-lens__sentence">
        <span className="sp-lens__line">{start} </span>
        <span className="sp-lens__choices">
          {scenes.map((scene, i) => (
            <button key={scene.text} type="button" aria-pressed={i === at} className="sp-lens__choice" onClick={() => choose(i)}>
              <Eye aria-hidden="true" strokeWidth={2} />
              {scene.text}{' '}
            </button>
          ))}
        </span>
        <span className="sp-lens__line">{end}</span>
      </div>
      <div className="sp-lens__headset" aria-hidden="true">
        <svg width="0" height="0" className="sp-lens__shape">
          <clipPath id="sp-lens" clipPathUnits="objectBoundingBox">
            <path d="M.1 0H.9C.975 0 1 .07 1 .22V.7C1 .92 .95 1 .87 1H.67C.61 1 .585 .965 .565 .885C.543 .8 .457 .8 .435 .885C.415 .965 .39 1 .33 1H.13C.05 1 0 .92 0 .7V.22C0 .07 .025 0 .1 0Z" />
          </clipPath>
        </svg>
        <span className="sp-lens__shell" />
        <span className="sp-lens__view">
          <Skeleton />
          {scenes.map((scene, i) =>
            scene.src ? (
              <Image
                key={scene.text}
                src={scene.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                style={{ objectPosition: scene.focus }}
                data-on={i === at ? 'true' : undefined}
              />
            ) : null,
          )}
        </span>
      </div>
    </div>
  )
}
