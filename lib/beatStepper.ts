/**
 * One gesture, one beat.
 *
 * The home scene used to be a long free-scrolling track (18 viewports) with a
 * "nearest rest point" snap. Getting from one pose to the next took dozens of
 * wheel notches or swipes, and a flick could carry you two beats at once.
 *
 * Now every deliberate input — a wheel notch, a trackpad swipe, a touch
 * swipe, an arrow key — moves exactly one beat, and the move is played as a
 * paced animation (STEP_DURATION) so the figure is seen changing pose rather
 * than jumping. While a move is playing, further input is swallowed, and so is
 * the inertia tail a trackpad keeps sending after the fingers have lifted —
 * otherwise one swipe would chain into three beats.
 *
 * After the last beat, one more step down opens the footer sheet (company
 * details, legal); a step up closes it again.
 *
 * Lenis calls `intercept` for every wheel/touch event before it does anything
 * itself (its `virtualScroll` option). Returning false tells Lenis to ignore
 * the event; true lets it through untouched (used on every route but home, and
 * while a card transition owns the input).
 */

import type Lenis from 'lenis'
import { SECTION_COUNT } from './sections'
import { SECTION_REST_POINT, scroll, syncSnapshot } from './scrollStore'

/** Seconds a single beat-to-beat move takes. Slow enough to watch the pose. */
export const STEP_DURATION = 1.7

/** A pause in the wheel stream this long (ms) marks the start of a new gesture. */
const GESTURE_GAP = 220
/** Wheel travel (px) needed before a gesture counts — filters stray nudges. */
const WHEEL_THRESHOLD = 24
/** Finger travel (px) needed before a swipe counts. */
const TOUCH_THRESHOLD = 36

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** 0..1 home progress at which beat `index` comes to rest. Beat 01 rests at the very top. */
export function restProgress(index: number) {
  if (index <= 0) return 0
  return (index + SECTION_REST_POINT) / SECTION_COUNT
}

/** The beat whose rest point is nearest to a 0..1 progress value. */
export function nearestBeat(progress: number) {
  const n = Math.round(progress * SECTION_COUNT - SECTION_REST_POINT)
  return Math.min(Math.max(n, 0), SECTION_COUNT - 1)
}

type VirtualScrollData = { deltaX: number; deltaY: number; event: WheelEvent | TouchEvent }

type Listener = () => void
const footerListeners = new Set<Listener>()

export const beatStepper = {
  /** Installed by HomeScrollDriver while the home route is mounted. */
  intercept: null as null | ((data: VirtualScrollData) => boolean),
  footerOpen: false,
  animating: false,
  setFooter(open: boolean) {
    if (beatStepper.footerOpen === open) return
    beatStepper.footerOpen = open
    footerListeners.forEach((l) => l())
    syncSnapshot()
  },
  subscribeFooter(listener: Listener) {
    footerListeners.add(listener)
    return () => {
      footerListeners.delete(listener)
    }
  },
}

/**
 * Wire the stepper to a Lenis instance. Returns a cleanup function.
 * `getSheet` returns the footer sheet's scroll container, so scrolling inside
 * an open sheet is left alone.
 */
export function installBeatStepper(lenis: Lenis, getSheet: () => HTMLElement | null) {
  let index = 0
  let lastWheelAt = 0
  let wheelAcc = 0
  let wheelConsumed = false
  let lastMag = 0
  let touchAcc = 0
  let touchConsumed = false

  const span = () => document.documentElement.scrollHeight - window.innerHeight

  const syncIndex = () => {
    const s = span()
    if (s > 0) index = nearestBeat(lenis.scroll / s)
  }
  syncIndex()

  const goTo = (target: number, duration = STEP_DURATION) => {
    const clamped = Math.min(Math.max(target, 0), SECTION_COUNT - 1)
    const s = span()
    if (s <= 0) return
    index = clamped
    beatStepper.animating = true
    lenis.scrollTo(restProgress(clamped) * s, {
      duration,
      easing: easeInOutCubic,
      force: true,
      lock: true,
      onComplete: () => {
        beatStepper.animating = false
        // Anything still streaming in now is the tail of the gesture that
        // caused this move; it stays consumed until the stream pauses.
        lastWheelAt = performance.now()
      },
    })
    // Safety net: if Lenis never reports completion (tab hidden mid-move),
    // release the lock anyway.
    window.setTimeout(() => {
      beatStepper.animating = false
    }, duration * 1000 + 400)
  }

  const step = (dir: 1 | -1) => {
    if (beatStepper.animating) return
    if (beatStepper.footerOpen) {
      if (dir < 0) beatStepper.setFooter(false)
      return
    }
    syncIndex()
    if (dir > 0 && index >= SECTION_COUNT - 1) {
      beatStepper.setFooter(true)
      return
    }
    if (dir < 0 && index <= 0) {
      // Already resting on beat 01: make sure we are fully at the top.
      if (lenis.scroll > 2) goTo(0, 0.9)
      return
    }
    goTo(index + dir)
  }

  /** True when the event happened inside the open footer sheet and that sheet can scroll that way. */
  const sheetCanScroll = (event: Event, deltaY: number) => {
    const sheet = getSheet()
    if (!sheet || !beatStepper.footerOpen) return false
    if (!(event.target instanceof Node) || !sheet.contains(event.target)) return false
    if (deltaY > 0) return sheet.scrollTop + sheet.clientHeight < sheet.scrollHeight - 1
    if (deltaY < 0) return sheet.scrollTop > 0
    return true
  }

  beatStepper.intercept = ({ deltaY, event }) => {
    // A card expanding into its page owns the input; let Lenis/ScrollProvider handle it.
    if (scroll.mode !== 'home') return true

    const isWheel = event.type === 'wheel'
    const isTouch = event.type.startsWith('touch')

    if (sheetCanScroll(event, deltaY)) return true // native scroll inside the sheet

    // Nothing moves until the load curtain has lifted — scrolling behind it is
    // what used to open the site halfway into beat 02.
    if (!scroll.entered) {
      if (event.cancelable && event.type !== 'touchstart') event.preventDefault()
      return false
    }

    if (isWheel) {
      if ((event as WheelEvent).ctrlKey) return true // pinch-zoom
      if (event.cancelable) event.preventDefault()
      const now = performance.now()
      const gap = now - lastWheelAt
      lastWheelAt = now
      const mag = Math.abs(deltaY)
      // A new gesture starts after a pause — but a trackpad's inertia tail
      // (ever-smaller deltas) can also pause on a busy frame, so a pause only
      // counts when the delta is not still decaying, or the pause is long.
      if (gap > 650 || (gap > GESTURE_GAP && mag >= lastMag * 0.9)) wheelConsumed = false
      lastMag = mag
      if (gap > 1200) wheelAcc = 0
      if (wheelConsumed || beatStepper.animating) {
        // Inertia tail, or input during a move: swallow it, and keep the
        // gesture marked as used so the tail cannot start a second step.
        wheelConsumed = true
        return false
      }
      wheelAcc += deltaY
      if (Math.abs(wheelAcc) >= WHEEL_THRESHOLD) {
        wheelConsumed = true
        step(wheelAcc > 0 ? 1 : -1)
        wheelAcc = 0
      }
      return false
    }

    if (isTouch) {
      if (event.type === 'touchstart') {
        touchAcc = 0
        touchConsumed = false
        return false // never cancel touchstart: taps must still work
      }
      if (event.type === 'touchend') return false
      if (event.cancelable) event.preventDefault()
      if (touchConsumed || beatStepper.animating) return false
      touchAcc += deltaY
      if (Math.abs(touchAcc) >= TOUCH_THRESHOLD) {
        touchConsumed = true
        step(touchAcc > 0 ? 1 : -1)
      }
      return false
    }

    return true
  }

  const onKey = (event: KeyboardEvent) => {
    if (scroll.mode !== 'home' || !scroll.entered) return
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target as HTMLElement | null
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
    // Space on a focused button or link presses it; it must not also scroll.
    if (event.key === ' ' && target && /^(BUTTON|A)$/.test(target.tagName)) return
    const inSheet = !!target?.closest('#home-footer-sheet')
    if (!inSheet && target?.closest('[role="dialog"]')) return
    if (inSheet && beatStepper.footerOpen) {
      // Inside the open footer sheet, keys scroll the sheet; Up at its top closes it.
      const sheet = getSheet()
      const atTop = !sheet || sheet.scrollTop <= 0
      if (event.key === 'Escape' || ((event.key === 'ArrowUp' || event.key === 'PageUp') && atTop)) {
        event.preventDefault()
        beatStepper.setFooter(false)
      }
      return
    }
    let dir: 1 | -1 | 0 = 0
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)) dir = 1
    else if (event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey)) dir = -1
    else if (event.key === 'Home') {
      event.preventDefault()
      beatStepper.setFooter(false)
      goTo(0)
      return
    } else if (event.key === 'End') {
      event.preventDefault()
      goTo(SECTION_COUNT - 1)
      return
    } else if (event.key === 'Escape' && beatStepper.footerOpen) {
      beatStepper.setFooter(false)
      return
    }
    if (!dir) return
    event.preventDefault()
    step(dir)
  }
  window.addEventListener('keydown', onKey)

  return {
    goTo: (i: number) => {
      beatStepper.setFooter(false)
      goTo(i, STEP_DURATION)
    },
    destroy: () => {
      beatStepper.intercept = null
      beatStepper.animating = false
      beatStepper.setFooter(false)
      window.removeEventListener('keydown', onKey)
    },
  }
}

/** Set while the home driver is mounted, so the HUD can jump to a beat the same way. */
export const beatNav = {
  goTo: null as null | ((index: number) => void),
}
