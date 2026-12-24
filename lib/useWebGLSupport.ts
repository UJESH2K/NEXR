'use client'

import { useEffect, useState } from 'react'

/** The answer cannot change during a visit, and asking again stalls the page: ask once. */
let known: boolean | null = null

/**
 * null until the probe has run, then true or false. Checked in an effect so
 * the server and the first client render agree; on later visits to the home
 * page the answer is there from the first render.
 */
export function useWebGLSupport() {
  const [supported, setSupported] = useState<boolean | null>(known)

  useEffect(() => {
    if (known === null) {
      try {
        const context = document.createElement('canvas').getContext('webgl2')
        known = Boolean(context)
        // Give it back at once; browsers allow only a few at a time.
        context?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        known = false
      }
    }
    setSupported(known)
  }, [])

  return supported
}
