'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUp } from 'lucide-react'

import { FOOTER } from '@/lib/content/footer'
import { COMPANY } from '@/lib/content/company'
import { setCursor, resetCursor } from '@/lib/cursorStore'

/**
 * The one footer: same content, same order, on every page. On the home route
 * it follows the scroll track, so it slides up over the 3D scene after the last
 * beat; on every other page it simply ends the page.
 *
 * Every word comes from lib/content/footer.ts and lib/content/company.ts. A
 * link with no URL yet shows as one `// Label` template line.
 */

const hoverable = {
  onMouseEnter: () => setCursor({ active: true }),
  onMouseLeave: () => resetCursor(),
}

type FooterLink = { label: string; href: string }

function Column({ heading, links }: { heading: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="sp-foot__heading">{heading}</h2>
      <ul className="sp-foot__list">
        {links.map((link) => {
          if (!link.href) {
            return (
              <li key={link.label} className="sp-todo sp-todo--dark">{`// ${link.label}`}</li>
            )
          }
          const external = /^https?:/.test(link.href)
          return (
            <li key={link.label}>
              <Link
                href={link.href}
                {...hoverable}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="sp-foot__link"
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const { grievanceOfficer: officer } = COMPANY

export function SiteFooter() {
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <footer
      id="site-footer"
      // pointer-events: the layout's <main> is transparent to clicks so the 3D
      // scene underneath it stays usable on the home route.
      className="sp-foot pointer-events-auto relative isolate"
      style={{ zIndex: 'var(--z-page)' }}
    >
      <div className="sp-wrap sp-foot__inner">
        {/* ── who we are, where to go ─────────────────────────────── */}
        <div className="sp-foot__top">
          <div>
            <Link href="/" {...hoverable} aria-label="NEXR home" className="sp-foot__brand">
              <Image src="/brand/meloworld-mark.webp" alt="" width={192} height={139} className="h-8 w-auto" />
              <span>NEXR</span>
            </Link>
            <p className="sp-foot__tagline">{FOOTER.tagline}</p>
          </div>

          <div className="sp-foot__cols">
            <Column heading={FOOTER.quickLinks.heading} links={FOOTER.quickLinks.links} />
            <div>
              <h2 className="sp-foot__heading">{FOOTER.contact.heading}</h2>
              <ul className="sp-foot__list">
                <li>
                  <a href={`mailto:${COMPANY.email}`} {...hoverable} className="sp-foot__link">
                    {COMPANY.email}
                  </a>
                </li>
                <li>
                  <a href={COMPANY.phoneHref} {...hoverable} className="sp-foot__link">
                    {COMPANY.phone}
                  </a>
                </li>
              </ul>
            </div>
            <Column heading={FOOTER.connect.heading} links={FOOTER.connect.links} />
            <Column heading={FOOTER.legal.heading} links={FOOTER.legal.links} />
          </div>
        </div>

        {/* ── help, first: the numbers are the thing someone may need ── */}
        <section className="sp-foot__care" aria-labelledby="foot-care">
          <div>
            <h2 id="foot-care" className="sp-foot__heading">
              {FOOTER.care.heading}
            </h2>
            {FOOTER.care.lines.map((line) => (
              <p key={line.slice(0, 24)} className="sp-foot__text">
                {line}
              </p>
            ))}
          </div>
          <div>
            <p className="sp-foot__intro">{FOOTER.care.intro}</p>
            <ul className="sp-foot__lines">
              {FOOTER.care.helplines.map((line) => (
                <li key={line.number}>
                  <a href={`tel:${line.number}`} {...hoverable} className="sp-foot__helpline">
                    <span className="sp-foot__number">{line.number}</span>
                    <span>
                      <span className="sp-foot__name">{line.name}</span>
                      <span className="sp-foot__note">{line.note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── company details ─────────────────────────────────────── */}
        <div className="sp-foot__company">
          <div>
            <h2 className="sp-foot__heading">{FOOTER.company.registered}</h2>
            <p className="sp-foot__text sp-foot__text--strong">{COMPANY.legalName}</p>
            <address className="sp-foot__text">{COMPANY.registeredOffice}</address>
            <p className="sp-foot__text">
              CIN {COMPANY.cin}
              <br />
              GSTIN {COMPANY.gstin}
            </p>
          </div>
          <div>
            <h2 className="sp-foot__heading">{FOOTER.company.office}</h2>
            <address className="sp-foot__text">{COMPANY.office}</address>
            <p className="sp-foot__text sp-foot__text--strong">{COMPANY.recognition}</p>
          </div>
          <div>
            <h2 className="sp-foot__heading">{FOOTER.company.grievance}</h2>
            <p className="sp-foot__text sp-foot__text--strong">
              {officer.name}, {officer.designation}
            </p>
            <p className="sp-foot__text">
              <a href={`mailto:${officer.email}`} {...hoverable} className="sp-foot__link">
                {officer.email}
              </a>
              <br />
              <a href={officer.phoneHref} {...hoverable} className="sp-foot__link">
                {officer.phone}
              </a>
            </p>
          </div>
          <div className="sp-foot__notes">
            {FOOTER.notes.map((note) => (
              <div key={note.heading}>
                <h2 className="sp-foot__heading">{note.heading}</h2>
                <p className="sp-foot__text">
                  {note.text}
                  {note.policy ? (
                    <>
                      {' '}
                      {note.policy.before}
                      {note.policy.href ? (
                        <Link href={note.policy.href} {...hoverable} className="sp-foot__link sp-foot__link--on">
                          {note.policy.label}
                        </Link>
                      ) : (
                        note.policy.label
                      )}
                      {note.policy.after}
                    </>
                  ) : null}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="sp-foot__base">
          <p>{FOOTER.copyright}</p>
          <button type="button" onClick={toTop} {...hoverable} aria-label="Back to top" className="sp-foot__up">
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
