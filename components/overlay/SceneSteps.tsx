'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { SECTION_COUNT } from '@/lib/sections'
import { sceneDriver } from '@/lib/sceneTrack'
import { SECTION_REST_POINT, scroll, setHomeProgress, syncSnapshot } from '@/lib/scrollStore'
import { useScrollApi } from '@/lib/ScrollProvider'
import { TOUCH_QUERY } from '@/lib/touchScene'

const LAST = SECTION_COUNT - 1

/**
 * How a step feels. With a mouse: slow and steady, it starts and stops gently.
 * Under a finger: it answers the swipe at once, then settles.
 */
const FEEL = {
  mouse: { seconds: 1.9, ease: 'power2.inOut', next: 1450 },
  touch: { seconds: 1.15, ease: 'power3.out', next: 480 },
}
/** Finger travel that counts as a swipe, px. */
const TRAVEL = 28
/** Seconds for the footer to come up over the scene, or go back down. */
const FOOTER_SECONDS = 1.5

const isField = (node: EventTarget | null) => node instanceof Element && Boolean(node.closest('input, select, textarea'))

/**
 * The home scene: one scroll, one section. The same rule for a wheel, a
 * trackpad, a finger and the arrow keys.
 *
 * The page itself does not scroll while the scene is on screen. A step plays
 * one animation that carries the camera, the figure and the words together, so
 * it always lands on a section and never between two. After the last section
 * the next step brings up the footer.
 *
 * Everything else reads one number, `scroll.homeProgress`.
 */
export function SceneSteps() {
  const { lenis } = useScrollApi()

  useEffect(() => {
    const root = document.documentElement
    const feel = window.matchMedia(TOUCH_QUERY).matches ? FEEL.touch : FEEL.mouse
    const state = { at: 0 }
    let target = scroll.activeCardIndex
    let firedAt = -1e6
    let tween: gsap.core.Tween | undefined

    // While locked the browser leaves vertical swipes to us (see the CSS).
    const lock = () => root.toggleAttribute('data-scene-lock', target < LAST)
    const atRest = () => delete root.dataset.moving

    const goTo = (index: number, immediate = false) => {
      const from = target
      target = Math.min(Math.max(index, 0), LAST)
      lock()
      if (window.scrollY > 0) {
        if (immediate || !lenis) window.scrollTo(0, 0)
        else lenis.scrollTo(0, { duration: 0.9, force: true })
      }
      tween?.kill()
      state.at = scroll.homeProgress * SECTION_COUNT
      const rest = target + SECTION_REST_POINT
      const write = () => {
        setHomeProgress(state.at / SECTION_COUNT)
        syncSnapshot()
      }
      if (immediate) {
        state.at = rest
        write()
        atRest()
        return
      }
      // The words leave as the camera starts and come back as it arrives.
      if (target !== from) root.dataset.moving = target > from ? 'down' : 'up'
      tween = gsap.to(state, {
        at: rest,
        duration: Math.min(feel.seconds + 0.25 * Math.max(Math.abs(target - from) - 1, 0), 3),
        ease: feel.ease,
        onUpdate() {
          write()
          if (this.progress() > 0.6 && scroll.activeCardIndex === target) atRest()
        },
        onComplete: atRest,
      })
    }

    /** Move by one section. False when there is none that way. */
    const step = (direction: 1 | -1, now = performance.now()) => {
      const next = target + direction
      if (next < 0 || next > LAST) return false
      if (now - firedAt > feel.next) {
        firedAt = now
        goTo(next)
      }
      return true
    }

    /** The footer is taller or shorter than the screen; stop at whichever comes first. */
    const footerStop = () => Math.min(window.innerHeight, root.scrollHeight - window.innerHeight)
    const glide = (y: number, now = performance.now()) => {
      firedAt = now
      lenis?.scrollTo(y, { duration: FOOTER_SECONDS, force: true, lock: true, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) })
    }

    const paused = () => scroll.mode !== 'home' || document.body.style.overflow === 'hidden'

    // ── wheel and trackpad ──
    // A trackpad keeps sending events for a second after the fingers lift. One
    // gesture must be one step, so a new step needs a pause or a fresh push.
    let wheelAt = 0
    let wheelSize = 0
    const onWheel = (event: WheelEvent) => {
      if (paused() || event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return
      // The event's own time, so a slow machine cannot turn one flick into two.
      const now = event.timeStamp
      const size = Math.abs(event.deltaY)
      const fresh = now - wheelAt > 110 || size > wheelSize * 1.6 + 8 || now - firedAt > feel.next + 900
      wheelAt = now
      wheelSize = size
      const direction = event.deltaY > 0 ? 1 : -1
      const y = window.scrollY
      const inFooter = y > 1

      // Words that do not fit a small window scroll inside their column first.
      const box = (event.target as Element | null)?.closest?.('.story-col')
      if (!inFooter && box && box.scrollHeight > box.clientHeight + 4 && getComputedStyle(box).overflowY === 'auto') {
        const room = direction > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop
        if (room > 2) {
          event.stopImmediatePropagation()
          return
        }
      }
      // Below the first screen of footer the page scrolls as usual.
      if (inFooter && y > footerStop() + 2) return
      if (inFooter && direction > 0 && y >= footerStop() - 2) return

      event.preventDefault()
      event.stopImmediatePropagation()
      if (size < 4 || !fresh || now - firedAt < feel.next) return
      if (inFooter) glide(direction > 0 ? footerStop() : 0, now)
      else if (!step(direction, now) && direction > 0) glide(footerStop(), now)
    }

    const onKey = (event: KeyboardEvent) => {
      if (paused() || isField(event.target) || event.altKey || event.ctrlKey || event.metaKey) return
      const space = event.key === ' ' && !(event.target as Element | null)?.closest?.('a, button')
      const direction = space
        ? event.shiftKey ? -1 : 1
        : ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key] as 1 | -1 | undefined)
      if (!direction) return
      const y = window.scrollY
      if (y > 1) {
        if (direction < 0 && y <= footerStop() + 2) {
          event.preventDefault()
          glide(0)
        }
        return
      }
      if (step(direction)) event.preventDefault()
      else if (direction > 0) {
        event.preventDefault()
        glide(footerStop())
      }
    }

    // ── finger ──
    type Gesture = { x: number; y: number; axis: '' | 'x' | 'y'; done: boolean; scroller: Element | null }
    let gesture: Gesture | null = null

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      const from = event.target as Element | null
      const busy =
        event.touches.length > 1 ||
        paused() ||
        window.scrollY > 1 ||
        from?.closest('.beatnav__list, .site-header nav, [role="dialog"], .sp-foot')
      gesture = busy
        ? null
        : { x: touch.clientX, y: touch.clientY, axis: '', done: false, scroller: from?.closest('.story-col') ?? null }
    }

    const onMove = (event: TouchEvent) => {
      if (!gesture) return
      const touch = event.touches[0]
      const dx = touch.clientX - gesture.x
      const dy = touch.clientY - gesture.y
      if (!gesture.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return
        gesture.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x'
      }
      if (gesture.axis === 'x') return

      const direction = dy < 0 ? 1 : -1
      // Words that do not fit (a phone held sideways) scroll first.
      const box = gesture.scroller
      if (box && box.scrollHeight > box.clientHeight + 4 && getComputedStyle(box).overflowY === 'auto') {
        const room = direction > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop
        if (room > 2) return
      }
      // The last section going down: the footer, by ordinary scrolling.
      if (!gesture.done && target + direction > LAST) {
        gesture = null
        return
      }
      if (event.cancelable) event.preventDefault()
      if (gesture.done || Math.abs(dy) < TRAVEL) return
      gesture.done = true
      // Moving on while the keyboard is open closes it.
      const field = document.activeElement
      if (field instanceof HTMLElement && isField(field)) field.blur()
      step(direction)
    }

    const onEnd = () => {
      gesture = null
    }

    sceneDriver.goTo = goTo
    lock()
    // The first section rests where every other one does, so she stands the
    // same size from the first frame to the last.
    const settle = requestAnimationFrame(() => goTo(target, true))
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onEnd, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(settle)
      tween?.kill()
      sceneDriver.goTo = null
      root.removeAttribute('data-scene-lock')
      atRest()
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('keydown', onKey)
    }
  }, [lenis])

  return null
}
