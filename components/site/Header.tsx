'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, MoveUpRight, X } from 'lucide-react'
import { HeaderNav } from './HeaderNav'
import { NavPill, type NavItem } from './NavPill'
import { SUBPAGE_ACTIONS, SUBPAGE_NAV, isLightRoute } from '@/lib/content/subpages'
import { SubNav } from '@/components/subpage/SubNav'
import { ROUTES } from '@/lib/routes'

// The sub pages, in the order the client gave: products, audiences, about.
// Labels and paths live in lib/content/subpages.ts.
const NAV: NavItem[] = SUBPAGE_NAV.map(({ label, href }) => ({ label, href }))

const isActive = (item: NavItem, pathname: string) =>
  item.match ? item.match(pathname) : pathname === item.href

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // On the home route the header floats over a full-bleed 3D room, so it drops
  // its bar entirely — a rule and a blurred panel across the top would cut the
  // sky in half and break the illusion of standing inside the scene. On every
  // other route the page scrolls underneath it and the bar is what keeps the
  // navigation legible.
  const overScene = pathname === '/'

  // A route change with the sheet still open leaves it covering the page it
  // just navigated to.
  useEffect(() => setOpen(false), [pathname])

  // The sheet covers the viewport on a phone, so the page behind it must not
  // scroll under the fingers.
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <header
      // Three zones on every interior page: the brand and the way back on the
      // left, the routes centred, the conversation on the right. The outer
      // columns are equal (1fr each), so the route list sits on the true
      // centre of the window rather than wherever the left edge pushes it,
      // and every control shares one height and one centre line.
      className={`site-header safe-top fixed inset-x-0 top-0 grid grid-cols-[1fr_auto] items-center gap-4 py-4 md:py-5 ${overScene ? 'lg:grid-cols-[1fr_auto_1fr]' : 'xl:grid-cols-[1fr_auto_1fr]'} ${
        overScene
          ? // Over the scene the bar is see-through to the pointer as well as
            // to the eye: the beat navigator shares this row, and an empty
            // header column sitting on top of it used to swallow its hover.
            'pointer-events-none bg-transparent [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_nav]:pointer-events-auto'
          : // Sub pages: the same floating chrome as the scene, no bar. The
            // empty middle of the row passes clicks through to the page.
            'site-header--framed site-header--light pointer-events-none bg-transparent [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_nav]:pointer-events-auto'
      }`}
      style={{ zIndex: 'var(--z-chrome)' }}
    >
      <div className="flex min-w-0 items-center gap-5">
        <Link
          href="/"
          aria-label="NEXR home"
          className="group inline-flex h-11 shrink-0 items-center gap-3"
        >
          <Image
            src="/brand/meloworld-mark.webp"
            alt=""
            width={192}
            height={139}
            priority
            // Belt and braces with ChromeScrim. The scrim guarantees a dark ground
            // under the header, and this keeps the mark readable even if a future
            // beat brightens the top of the frame — which is exactly what happened
            // the last time the sky was allowed to get light.
            style={
              overScene
                ? { filter: 'drop-shadow(0 2px 10px rgb(20 9 5 / 0.75))' }
                : undefined
            }
            className={`w-auto transition-opacity duration-300 group-hover:opacity-80 ${
              overScene || isLightRoute(pathname) ? 'h-8 md:h-9' : 'h-7'
            }`}
          />
          {/* Kept for anyone with images off, and for the accessible name. It is
              hidden visually over the scene, where the mark stands alone, and
              below wide desktops, where it would crowd the way-back control. */}
          <span
            className={
              overScene || isLightRoute(pathname)
                ? 'sr-only'
                : 'hidden font-display text-lg uppercase leading-none tracking-[0.32em] text-[#24150C] xl:inline'
            }
          >
            Nexr
          </span>
        </Link>

        {/* Back and Home, beside the logo — where people look for a way back.
            On the scene itself they are meaningless (you cannot go back to
            where you already are), so they only mount on every other route. */}
        {!overScene && !isLightRoute(pathname) ? <HeaderNav /> : null}
      </div>

      {/* The route capsule. Over the scene the centre of this row belongs to
          the beat navigator, so the routes live in the menu there instead. */}
      {overScene ? (
        <span className="hidden lg:block" aria-hidden="true" />
      ) : (
        <div className={`hidden justify-center ${isLightRoute(pathname) ? 'xl:flex' : 'lg:flex'}`}>
          {/* Sub pages: every route in one black pill (SubNav); other routes keep the capsule. */}
          {isLightRoute(pathname) ? (
            <SubNav items={NAV} pathname={pathname} />
          ) : (
            <NavPill items={NAV} pathname={pathname} />
          )}
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        {/* The script names the top-page call to action "Book A Demo", so it
            reads the same at every width. The label used to grow into "Start a
            conversation" above 1280px, which was the only reason this carried
            two spans: at 390px that wording pushed the menu button off the
            screen entirely, and between 1024 and 1280 it crowded the centred
            route list. One short label has neither problem. */}
        {/* Opens the quick-contact popup rather than navigating — see
            ContactModal. /contact still exists, and is what "book a full
            demo" inside the popup goes to; this is the fast path for someone
            who wants to send one line and not visit a whole page to do it. */}
        {/* Everywhere it goes to the Let's Connect beat; on the scene itself
            ScrollProvider turns the click into a glide to that beat. */}
        {(
          // The same black button on every route (home-scene.css styles .btn-primary).
          <Link
            href={ROUTES.connect}
            data-tour="header-demo"
            className="btn-primary btn-primary--compact group"
          >
            {SUBPAGE_ACTIONS.connect.label}
            <MoveUpRight
              size={13}
              className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        )}

        <button
          onClick={() => setOpen((value) => !value)}
          data-tour="header-menu"
          className={`btn-round flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${overScene ? '' : isLightRoute(pathname) ? 'xl:hidden' : 'lg:hidden'}`}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
        >
          {open ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`safe-bottom absolute inset-x-3 top-[4.6rem] max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl p-4 shadow-2xl lg:left-auto lg:right-10 lg:w-80 bg-[#120a05] ${overScene ? '' : isLightRoute(pathname) ? 'xl:hidden' : 'lg:hidden'}`}
          >
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item, pathname) ? 'page' : undefined}
                    className="block rounded-xl px-4 py-3.5 text-[16px] font-medium text-bone/90 hover:bg-white/5 hover:text-ember aria-[current=page]:text-ember"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {/* Contact belongs in the list as well as in the button: on a
                  phone the sheet is where people look for a route to a human. */}
              <li>
                <Link
                  href={ROUTES.connect}
                  onClick={() => setOpen(false)}
                  className="site-sheet__connect block w-full rounded-xl px-4 py-3.5 text-[16px] font-semibold text-ember hover:bg-white/5"
                >
                  {SUBPAGE_ACTIONS.connect.label}
                </Link>
              </li>
            </ul>

          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
