'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, BadgeCheck, Building2, LifeBuoy, Mail, MapPin, Phone, ShieldAlert } from 'lucide-react'

import { COMPANY, copyrightLine } from '@/lib/content/company'
import { InstagramIcon, LinkedInIcon, XIcon, YouTubeIcon } from '@/components/ui/SocialIcons'
import { setCursor, resetCursor } from '@/lib/cursorStore'
import HalftoneWordmarkFooter from '@/components/ui/halftone-wordmark-footer'

/**
 * The end of every interior page.
 *
 * Two parts, stacked, never overlapping:
 *
 *   1. **The map.** Brand, contact and the demo button on the left; three
 *      columns of real routes on the right; then a hairline with the legal
 *      line and a way back to the top. Every label is a route name — nothing
 *      here is marketing copy except the home page's own headline under the
 *      mark.
 *
 *   2. **The signature.** NEXR set enormous and printed as halftone dots,
 *      cropped by the bottom edge of the page (components/ui/
 *      halftone-wordmark-footer). The dots part around the pointer and warm to
 *      ember as they are pushed; a click sends a ring through the word. It has
 *      its own band, so the word can be big without ever sitting under a link.
 *
 * **Not on the home route.** `/` is a full-bleed 3D room with its own scroll
 * driver and its own ending; a footer under it would either be unreachable or
 * cut the scene in half. Every other route scrolls normally and ends here.
 */

const ROOMS = [
  { label: 'The Gap', href: '/explore/gap' },
  { label: 'Belief', href: '/explore/belief' },
  { label: 'MeloWorld', href: '/explore/meloworld' },
  { label: 'VR Wellness', href: '/explore/vr-wellness' },
]

const COMPANY_LINKS = [
  { label: 'Explore', href: '/explore' },
  { label: 'Our Approach', href: '/approach' },
  { label: 'Trust', href: '/trust' },
  { label: 'Let’s Talk', href: '/contact' },
]

const AUDIENCES = [
  { label: 'Workplaces', href: '/explore/vr-wellness#workplaces' },
  { label: 'Educational Institutions', href: '/explore/vr-wellness#education' },
  { label: 'Healthcare Providers', href: '/explore/vr-wellness#healthcare' },
]

/** The footer's own ground — the halftone band is painted to match it. */
export const FOOTER_BG = '#0d0806'

const hoverable = {
  onMouseEnter: () => setCursor({ active: true }),
  onMouseLeave: () => resetCursor(),
}

function Column({ heading, links }: { heading: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="t-meta flex items-center gap-2 text-ember-soft/85">
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ember" />
        {heading}
      </h2>
      <ul className="mt-6 space-y-3.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              {...hoverable}
              className="footer-link group inline-flex items-center gap-1.5 text-[15px] leading-[1.45] text-sand/70 transition-colors duration-300 hover:text-bone"
            >
              <span>{link.label}</span>
              <ArrowUpRight
                aria-hidden="true"
                size={13}
                className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-ember group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The canvas sets the word in whatever face it is handed by name, and the
 * site's display face (Playfair, via next/font) has a generated family name.
 * Read it off the custom property once the page is up.
 */
function useDisplayFamily() {
  const [family, setFamily] = useState('Georgia, "Times New Roman", serif')
  useEffect(() => {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--font-playfair').trim()
    if (value) setFamily(`${value}, Georgia, serif`)
  }, [])
  return family
}

/** Smaller dots on a phone, so the word keeps enough rows to read. */
function useDotGap() {
  const [gap, setGap] = useState(6)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)')
    const apply = () => setGap(query.matches ? 4 : 6)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])
  return gap
}

const SOCIALS = [
  { id: 'linkedin', label: 'LinkedIn', href: COMPANY.social.linkedin, Icon: LinkedInIcon },
  { id: 'instagram', label: 'Instagram', href: COMPANY.social.instagram, Icon: InstagramIcon },
  { id: 'youtube', label: 'YouTube', href: COMPANY.social.youtube, Icon: YouTubeIcon },
  { id: 'x', label: 'X', href: COMPANY.social.x, Icon: XIcon },
].filter((s) => s.href)

const POLICIES = COMPANY.policies.filter((p) => p.href)

function InfoBlock({ icon, heading, children }: { icon: React.ReactNode; heading: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 md:p-6">
      <p className="t-meta flex items-center gap-2.5 text-ember-soft/90">
        <span aria-hidden="true" className="text-ember">{icon}</span>
        {heading}
      </p>
      <div className="mt-3 text-[14px] leading-[1.65] text-sand/70">{children}</div>
    </div>
  )
}

/**
 * Everything in the footer except the halftone signature. Shared by the footer
 * under every interior page and the footer sheet that closes the home scene.
 */
export function FooterBody({ onBackToTop }: { onBackToTop?: () => void }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-16 sm:px-6 md:px-10 md:pb-14 md:pt-24">
      {/* ── brand + map ─────────────────────────────────────────────── */}
      <div className="grid gap-14 lg:grid-cols-[1.05fr_2fr] lg:gap-20">
        <div>
          <Link href="/" {...hoverable} aria-label="NEXR home" className="group inline-flex items-center gap-4">
            <Image
              src="/brand/meloworld-mark.webp"
              alt=""
              width={192}
              height={139}
              className="h-10 w-auto transition-transform duration-500 group-hover:-rotate-6"
            />
            <span className="font-display text-xl uppercase leading-none tracking-[0.34em] text-bone">Nexr</span>
          </Link>

          <p className="mt-7 max-w-[24ch] font-display text-[clamp(1.35rem,2.2vw,1.7rem)] leading-[1.25] text-bone/85">
            Step into wellbeing. On your terms.
          </p>

          <div className="mt-8 flex flex-col items-start gap-3.5">
            <Link href="/contact" {...hoverable} className="btn-primary group">
              Book A Demo
              <ArrowUpRight
                size={13}
                className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
            <a
              href={`mailto:${COMPANY.email}`}
              {...hoverable}
              className="mt-2 inline-flex items-center gap-2.5 text-[14px] text-sand/70 transition-colors hover:text-ember"
            >
              <Mail size={15} strokeWidth={1.7} className="text-ember/80" />
              {COMPANY.email}
            </a>
            <a
              href={COMPANY.phoneHref}
              {...hoverable}
              className="inline-flex items-center gap-2.5 text-[14px] text-sand/70 transition-colors hover:text-ember"
            >
              <Phone size={15} strokeWidth={1.7} className="text-ember/80" />
              {COMPANY.phone}
            </a>
            {SOCIALS.length ? (
              <ul className="mt-3 flex items-center gap-2" aria-label="Social media">
                {SOCIALS.map(({ id, label, href, Icon }) => (
                  <li key={id}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      {...hoverable}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-bone/70 transition-colors hover:border-ember hover:text-ember"
                    >
                      <Icon size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3">
          <Column heading="Rooms" links={ROOMS} />
          <Column heading="NEXR" links={COMPANY_LINKS} />
          <div className="col-span-2 sm:col-span-1">
            <Column heading="Who it’s for" links={AUDIENCES} />
          </div>
        </nav>
      </div>

      {/* ── company details ─────────────────────────────────────────── */}
      <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
        <InfoBlock icon={<Building2 size={15} strokeWidth={1.7} />} heading="Registered office">
          <p className="font-medium text-bone/85">{COMPANY.legalName}</p>
          <p className="mt-1">{COMPANY.registeredOffice}</p>
          <p className="mt-3 font-mono text-[12px] tracking-[0.04em] text-bone/55">
            CIN {COMPANY.cin}
            <br />
            GSTIN {COMPANY.gstin}
          </p>
        </InfoBlock>
        <InfoBlock icon={<MapPin size={15} strokeWidth={1.7} />} heading="Office">
          <p>{COMPANY.office}</p>
          {COMPANY.recognitions.map((r) => (
            <p
              key={r}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-ember/30 bg-ember/10 px-3 py-1.5 text-[12.5px] font-medium text-ember-soft"
            >
              <BadgeCheck size={14} strokeWidth={1.8} className="text-ember" />
              {r}
            </p>
          ))}
        </InfoBlock>
        <InfoBlock icon={<ShieldAlert size={15} strokeWidth={1.7} />} heading="Grievance Officer">
          <p className="font-medium text-bone/85">
            {COMPANY.grievanceOfficer.name}, {COMPANY.grievanceOfficer.designation}
          </p>
          <p className="mt-1">
            <a href={`mailto:${COMPANY.grievanceOfficer.email}`} {...hoverable} className="transition-colors hover:text-ember">
              {COMPANY.grievanceOfficer.email}
            </a>
          </p>
          <p>
            <a href={COMPANY.grievanceOfficer.phoneHref} {...hoverable} className="transition-colors hover:text-ember">
              {COMPANY.grievanceOfficer.phone}
            </a>
          </p>
        </InfoBlock>
      </div>

      {/* ── crisis disclaimer ───────────────────────────────────────── */}
      <aside
        aria-label="Important: not an emergency service"
        className="mt-4 grid gap-6 rounded-2xl border border-ember/25 bg-[linear-gradient(135deg,rgb(255_121_1/0.08),rgb(255_121_1/0.02))] p-5 md:grid-cols-[1.4fr_1fr] md:items-center md:gap-10 md:p-7"
      >
        <div>
          <p className="t-meta flex items-center gap-2.5 text-ember-soft">
            <LifeBuoy size={15} strokeWidth={1.7} className="text-ember" />
            Not an emergency service
          </p>
          {COMPANY.disclaimer.lines.map((line) => (
            <p key={line.slice(0, 20)} className="mt-3 text-[14px] leading-[1.65] text-sand/75">
              {line}
            </p>
          ))}
        </div>
        <div>
          <p className="text-[13px] font-medium text-bone/70">{COMPANY.disclaimer.intro}</p>
          <ul className="mt-3 grid gap-2.5">
            {COMPANY.disclaimer.helplines.map((h) => (
              <li key={h.name}>
                <a
                  href={h.href}
                  {...hoverable}
                  className="group flex items-center gap-4 rounded-xl border border-white/10 bg-abyss/60 px-4 py-3 transition-colors hover:border-ember/60"
                >
                  <span className="font-display text-[1.6rem] font-semibold leading-none text-ember">{h.number}</span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-bone">{h.name}</span>
                    <span className="block text-[12.5px] leading-snug text-sand/60">{h.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ── legal line ──────────────────────────────────────────────── */}
      <div className="mt-12 flex flex-col-reverse gap-5 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <p className="text-[12.5px] text-bone/50">{copyrightLine()}</p>
          {POLICIES.length ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {POLICIES.map((p) => (
                <li key={p.label}>
                  <Link href={p.href} {...hoverable} className="text-[12.5px] text-bone/60 transition-colors hover:text-ember">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {onBackToTop ? (
          <button
            type="button"
            onClick={onBackToTop}
            {...hoverable}
            className="group inline-flex items-center gap-2.5 self-start text-[12.5px] font-medium text-bone/60 transition-colors hover:text-ember sm:self-auto"
          >
            Back to top
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors group-hover:border-ember/70">
              <ArrowUp size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
            </span>
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function SiteFooter() {
  const pathname = usePathname()
  const family = useDisplayFamily()
  const dotGap = useDotGap()
  // Interior routes currently use a single viewport-sized Coming Soon screen.
  // Keep the shared site footer out of their document flow so they cannot scroll.
  if (pathname !== '/') return null
  if (pathname === '/') return null

  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <footer
      // pointer-events: the layout's <main> is transparent to clicks so the 3D
      // scene underneath it stays usable on the home route, and anything that
      // wants a cursor has to opt back in.
      className="pointer-events-auto relative isolate overflow-hidden border-t border-white/10"
      style={{ zIndex: 'var(--z-page)', backgroundColor: FOOTER_BG }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%]"
        style={{ background: 'radial-gradient(60% 70% at 50% 100%, rgb(255 121 1 / 0.10), transparent 70%)' }}
      />

      <FooterBody onBackToTop={toTop} />

      {/* ── the signature ───────────────────────────────────────────── */}
      <HalftoneWordmarkFooter
        chrome={false}
        wordmark="NEXR"
        fontFamily={family}
        fontWeight={900}
        dotGap={dotGap}
        radius={90}
        crop={0.16}
        grain={0.4}
        height="clamp(104px, 21vw, 420px)"
        palette={{ background: FOOTER_BG, ink: '#6b4126', warm: '#ff7901' }}
        className="footer-halftone"
      />
    </footer>
  )
}
