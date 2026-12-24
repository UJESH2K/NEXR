'use client'

import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SceneSteps } from './SceneSteps'

/**
 * The home page is one screen (the scene) with the footer under it.
 *
 * SceneSteps moves the scene, one section per scroll, swipe or key press. This
 * component is only the empty screen the page scrolls past to reach the
 * footer, and the flag that lets the navigator step aside for it.
 */
export function HomeScrollDriver() {
  const track = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const past = ScrollTrigger.create({
      trigger: track.current,
      start: 'bottom 70%',
      onEnter: () => document.documentElement.setAttribute('data-past-scene', ''),
      onLeaveBack: () => document.documentElement.removeAttribute('data-past-scene'),
    })
    return () => {
      past.kill()
      document.documentElement.removeAttribute('data-past-scene')
    }
  })

  return (
    <>
      <SceneSteps />
      <div
        id="home-track"
        ref={track}
        // It covers the canvas and the words: without this it would take their clicks.
        style={{ height: '100svh', pointerEvents: 'none' }}
        aria-hidden="true"
      />
    </>
  )
}
