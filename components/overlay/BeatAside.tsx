'use client'

import Link from 'next/link'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { SECTIONS, type Aside, type Cta, type Section } from '@/lib/sections'
import { useScrollApi } from '@/lib/ScrollProvider'
import { sceneDriver } from '@/lib/sceneTrack'
import { ConnectForm } from '@/components/site/ConnectForm'
import { Emphasis } from '@/components/ui/Emphasis'
import { PointDoodle } from '@/components/ui/PointDoodle'
import { AudienceList, AudiencePanel } from './Audiences'
import { Voices } from './Voices'

/**
 * The right-hand column of a beat (desktop), and the same content inline under
 * the left column on phones (AsideInline). One renderer per `aside.kind` in
 * lib/sections.ts. Words come only from lib/sections.ts / lib/content.
 */

/** A button that either opens a page (`href`) or glides the scene to a beat (`beat`). */
export function CtaLink({ cta, className, children }: { cta: Cta; className: string; children: ReactNode }) {
  const { goToSection } = useScrollApi()
  if (cta.beat) {
    const index = SECTIONS.findIndex((s) => s.id === cta.beat)
    // A real anchor, so it still works on the static (no-WebGL) home page;
    // on the 3D scene it glides to the beat instead of jumping.
    return (
      <a
        href={`#${cta.beat}`}
        className={className}
        onClick={(event) => {
          if (!sceneDriver.goTo || index < 0) return
          event.preventDefault()
          goToSection(index)
        }}
      >
        {children}
      </a>
    )
  }
  return (
    <Link
      href={cta.href ?? '/'}
      className={className}
      {...(cta.newTab ? { target: '_blank', rel: 'noopener', 'aria-label': `${cta.label}, opens in a new tab` } : {})}
    >
      {children}
    </Link>
  )
}

/** Right: opens a page. Down: moves down this page. Up and out: opens a new tab. */
export function Arrow({ down = false, out = false }: { down?: boolean; out?: boolean }) {
  const Icon = down ? ArrowDown : out ? ArrowUpRight : ArrowRight
  return <Icon aria-hidden="true" size={17} strokeWidth={2} className={`scene-btn__arrow ${down ? 'scene-btn__arrow--down' : ''}`} />
}

/* Everything below is type set straight onto the scene. No panels, no glass,
   no boxes: hierarchy comes from size, weight and space. */

/* ── detail: the description, first paragraph larger ──────────────────── */

function Detail({ aside }: { aside: Extract<Aside, { kind: 'detail' }> }) {
  return (
    <div>
      {aside.paragraphs.map((p, i) => (
        <p key={p.slice(0, 24)} className={i === 0 ? 'aside-lead' : 'aside-body'}>
          <Emphasis>{p}</Emphasis>
        </p>
      ))}
      {aside.buttons ? (
        <div className="aside-actions pointer-events-auto">
          {aside.buttons.map((b, i) => (
            <CtaLink key={b.label} cta={b} className={`scene-btn ${i === 0 ? '' : 'scene-btn--dark'}`}>
              {b.label}
              <Arrow down={Boolean(b.beat)} />
            </CtaLink>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/* ── points: what makes NEXR different ────────────────────────────────── */

/**
 * Each point is one sentence from the script, set in two sizes: the part worth
 * remembering is large, the rest is quiet, so four glances give four ideas.
 * They arrive one at a time, each with its drawing. Pointing at one dims the others.
 */
function Points({ aside }: { aside: Extract<Aside, { kind: 'points' }> }) {
  return (
    <div className="pointer-events-auto">
      <ul className="points">
        {aside.items.map(({ text, key, doodle }, i) => {
          const [before, after] = text.split(key)
          return (
            <li key={text} className="point" style={{ '--i': i } as CSSProperties}>
              <PointDoodle name={doodle} />
              <p className="point__text">
                {before ? <span className="point__rest">{before}</span> : null}
                <strong className="point__key">{key}</strong>
                {after ? <span className="point__rest">{after}</span> : null}
              </p>
            </li>
          )
        })}
      </ul>
      {aside.button ? (
        <CtaLink cta={aside.button} className="scene-btn mt-8">
          {aside.button.label}
          <Arrow />
        </CtaLink>
      ) : null}
    </div>
  )
}

function renderAside(section: Section, at: number) {
  const aside = section.aside
  if (!aside) return null
  switch (aside.kind) {
    case 'detail':
      return <Detail aside={aside} />
    case 'audiences':
      return <AudiencePanel items={aside.items} at={at} />
    case 'points':
      return <Points aside={aside} />
    case 'testimonials':
      return <Voices aside={aside} />
    case 'form':
      return <ConnectForm />
  }
}

/** Desktop: the column on the far side of the figure. `at` is the chosen audience. */
export function BeatAside({ section, at }: { section: Section; at: number }) {
  if (!section.aside) return null
  return (
    <div
      className="story-col story-col--mid story-col--aside absolute hidden lg:block"
      style={{ right: 'var(--gutter)' }}
    >
      {renderAside(section, at)}
    </div>
  )
}

/** Static (no-WebGL) home: the content at every width. */
export function AsideBlock({ section }: { section: Section }) {
  const [at, setAt] = useState(0)
  return (
    <div className="mt-8 max-w-xl">
      {section.aside?.kind === 'audiences' ? <AudienceList items={section.aside.items} at={at} pick={setAt} /> : null}
      {renderAside(section, at)}
    </div>
  )
}

/** Phones and tablets: the same content, inline under the left column. */
export function AsideInline({ section, at }: { section: Section; at: number }) {
  return <div className="aside-inline mt-5 lg:hidden">{renderAside(section, at)}</div>
}
