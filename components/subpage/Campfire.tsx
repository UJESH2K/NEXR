'use client'

import { useState, type CSSProperties, type MouseEvent } from 'react'

/** Where the fire sits in public/images/world/gathering.webp, as fractions of the picture. */
const FIRE = { x: 0.503, y: 0.7, rx: 0.09, ry: 0.14 }
const RATIO = 1600 / 1000
const EMBERS = 14

type Spark = { id: number; x: number; y: number }

/**
 * A small thing to find: tap the campfire and it sends up sparks. It only
 * goes over the stand-in picture; a final photo has its fire somewhere else.
 */
export function Campfire() {
  const [sparks, setSparks] = useState<Spark[]>([])

  const poke = (event: MouseEvent<HTMLSpanElement>) => {
    // The picture is cropped to fill its box, so work out where the fire landed.
    const box = event.currentTarget.getBoundingClientRect()
    const width = Math.max(box.width, box.height * RATIO)
    const height = width / RATIO
    const x = box.width / 2 + (FIRE.x - 0.5) * width
    const y = box.height / 2 + (FIRE.y - 0.5) * height
    const dx = (event.clientX - box.left - x) / (FIRE.rx * width)
    const dy = (event.clientY - box.top - y) / (FIRE.ry * height)
    if (dx * dx + dy * dy > 1) return
    const id = Date.now()
    setSparks((all) => [...all.slice(-3), { id, x, y: y - 0.06 * height }])
    window.setTimeout(() => setSparks((all) => all.filter((spark) => spark.id !== id)), 2600)
  }

  return (
    <span className="sp-fire" aria-hidden="true" onClick={poke}>
      {sparks.map((spark) => (
        <span key={spark.id} className="sp-fire__burst" style={{ left: spark.x, top: spark.y }}>
          {Array.from({ length: EMBERS }, (_, i) => (
            <i
              key={i}
              style={
                {
                  '--drift': `${((i * 37) % 100) - 50}px`,
                  '--rise': `${-110 - ((i * 53) % 130)}px`,
                  '--wait': `${(i % 7) * 70}ms`,
                  '--size': `${4 + (i % 4) * 2}px`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      ))}
    </span>
  )
}
