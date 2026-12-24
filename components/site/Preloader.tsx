'use client'

import { useEffect, useRef } from 'react'
import { useProgress } from '@react-three/drei'
import { scroll } from '@/lib/scrollStore'

/**
 * Drives the load curtain (Curtain.tsx) on the home page.
 *
 * It is there only while there is something to wait for: the 3D figure on a
 * first visit. It leaves the moment the scene is ready, and after MAX_VISIBLE
 * even if it is not. Coming back to the home page, with the figure already
 * loaded, it does not show at all.
 */

/** Long enough to be read as a page opening, not as a flicker. */
const MIN_VISIBLE = 450
/** Nobody waits longer than this; the figure then appears when it lands. */
const MAX_VISIBLE = 4500
/** The fade, as in the CSS. */
const FADE_MS = 550

export function Preloader({ waitForAssets = true }: { waitForAssets?: boolean }) {
  const { progress, total } = useProgress()
  const live = useRef({ progress, total, waitForAssets })
  live.current = { progress, total, waitForAssets }

  // Runs once per visit to the home page. `waitForAssets` turns true a frame
  // after mount (the WebGL probe), so it is read live from the ref.
  useEffect(() => {
    const curtain = document.getElementById('nexr-curtain')
    if (!curtain) return
    const ready = () => live.current.total > 0 && live.current.progress >= 100

    // Not the first page of the visit, and everything is here: nothing to show.
    if (curtain.classList.contains('is-gone') && ready()) {
      scroll.entered = true
      return
    }
    if (document.documentElement.dataset.route !== 'home' && ready()) {
      scroll.entered = true
      return
    }

    const start = performance.now()
    let value = 0.12
    let raf = 0
    const timers: number[] = []
    curtain.classList.remove('is-gone', 'is-leaving')
    curtain.classList.add('is-driven')

    const tick = () => {
      const elapsed = performance.now() - start
      const { progress: p, waitForAssets: waiting } = live.current
      // The loader reports in jumps; the line creeps on between them.
      const crawl = 0.85 * (1 - Math.exp(-elapsed / 1400))
      const real = !waiting || ready() ? 1 : Math.max(crawl, live.current.total > 0 ? p / 100 : 0)
      value += (real - value) * 0.16
      curtain.style.setProperty('--p', value.toFixed(3))
      if ((real === 1 && elapsed >= MIN_VISIBLE) || elapsed > MAX_VISIBLE) {
        curtain.style.setProperty('--p', '1')
        curtain.classList.add('is-leaving')
        timers.push(
          // The words wait for the curtain instead of arriving behind it.
          window.setTimeout(() => {
            scroll.entered = true
          }, 200),
          window.setTimeout(() => curtain.classList.add('is-gone'), FADE_MS + 50),
        )
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach((id) => window.clearTimeout(id))
      // Never leave it over the next page.
      curtain.classList.add('is-gone')
    }
  }, [])

  return null
}
