'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useScrollSnapshot } from '@/lib/useScrollSnapshot'
import { useEntered } from '@/lib/useEntered'

/**
 * "Scroll down", written by hand.
 *
 * On the first section only (NEXR, 24 Dec 2026). It stays until the visitor
 * scrolls, never leaves on a timer, and is back when they return to the top.
 */
export function HomeGuide() {
  const { activeCard } = useScrollSnapshot()
  const entered = useEntered()
  const shown = entered && activeCard === 0

  return (
    <div className="overlay-layer pointer-events-none fixed inset-0" style={{ zIndex: 'var(--z-chrome)' }}>
      <AnimatePresence>
        {shown ? (
          <motion.div
            key="scroll-down"
            className="scroll-doodle"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
          >
            <span className="scroll-doodle__text">Scroll down</span>
            {/* A loose, hand-drawn line falling to an arrowhead. */}
            <svg className="scroll-doodle__arrow" viewBox="0 0 40 70" fill="none">
              <path
                className="doodle-line"
                pathLength={1}
                d="M22 4c-8 10 8 16 0 26-6 8-6 18-2 30"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                className="doodle-head"
                pathLength={1}
                d="M20 60l-8-9M20 60l7-10"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
