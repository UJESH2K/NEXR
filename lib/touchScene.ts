'use client'

import { useSyncExternalStore } from 'react'

/**
 * Phones and tablets: a finger, no mouse. Everything that behaves differently
 * under a finger asks this one question, and home-scene.css uses the same
 * media query. Laptops and desktops never match it.
 */
export const TOUCH_QUERY = '(hover: none) and (pointer: coarse)'

const subscribe = (notify: () => void) => {
  const query = window.matchMedia(TOUCH_QUERY)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

export const useTouchScene = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(TOUCH_QUERY).matches, () => false)
