'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { ChevronUp } from 'lucide-react'
import { beatStepper } from '@/lib/beatStepper'
import { FOOTER_BG, FooterBody } from '@/components/site/SiteFooter'

const subscribe = (l: () => void) => beatStepper.subscribeFooter(l)
const get = () => beatStepper.footerOpen
const getServer = () => false

/**
 * The end of the home scene.
 *
 * The home route is a full-bleed 3D room, so the normal footer cannot sit
 * under it. Instead, one more scroll step past the last beat slides this sheet
 * up over the scene (company details, legal, crisis numbers); a step back up —
 * or the handle, or Escape — puts it away and returns to "Let's Talk".
 */
export function HomeFooterSheet() {
  const open = useSyncExternalStore(subscribe, get, getServer)
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      sheet.current?.scrollTo({ top: 0 })
      sheet.current?.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => beatStepper.setFooter(false)}
        className="fixed inset-0 transition-opacity duration-700"
        style={{
          zIndex: 'var(--z-sheet)',
          background: 'linear-gradient(to top, rgb(0 0 0 / 0.65), rgb(0 0 0 / 0.15))',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
        }}
      />
      <div
        id="home-footer-sheet"
        ref={sheet}
        role="dialog"
        aria-modal="false"
        aria-label="Company details"
        aria-hidden={!open}
        tabIndex={-1}
        data-lenis-prevent
        className="home-footer-sheet fixed inset-x-0 bottom-0 max-h-[86svh] overflow-y-auto overscroll-contain rounded-t-[2rem] border-t border-white/10 outline-none"
        style={{
          zIndex: 'var(--z-sheet)',
          backgroundColor: FOOTER_BG,
          transform: open ? 'translateY(0)' : 'translateY(104%)',
          visibility: open ? 'visible' : 'hidden',
          transition: open
            ? 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0s'
            : 'transform 700ms cubic-bezier(0.7, 0, 0.84, 0), visibility 0s 700ms',
          pointerEvents: open ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          onClick={() => beatStepper.setFooter(false)}
          className="sticky top-0 z-10 mx-auto flex w-full items-center justify-center gap-2 bg-gradient-to-b from-[#0d0806] via-[#0d0806]/95 to-transparent pb-4 pt-3 text-[12.5px] font-medium text-bone/60 transition-colors hover:text-ember"
        >
          <span aria-hidden="true" className="h-1 w-10 rounded-full bg-white/20" />
          <span className="sr-only">Close and return to Let’s Talk</span>
          <ChevronUp aria-hidden="true" size={14} className="rotate-180" />
        </button>
        <FooterBody />
      </div>
    </>
  )
}
