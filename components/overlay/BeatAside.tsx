'use client'

import Link from 'next/link'
import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { SECTIONS, type Aside, type Cta, type Section } from '@/lib/sections'
import { setCursor, resetCursor } from '@/lib/cursorStore'
import { useScrollApi } from '@/lib/ScrollProvider'
import { CONTACT_EMAIL } from '@/lib/contact'
import { Emphasis } from '@/components/ui/Emphasis'
import { PointDoodle } from '@/components/ui/PointDoodle'

/**
 * The right-hand column of a beat (desktop), and the same content inline under
 * the left column on phones (AsideInline). One renderer per `aside.kind` in
 * lib/sections.ts. Words come only from lib/sections.ts / lib/content.
 */

const hoverable = {
  onMouseEnter: () => setCursor({ active: true }),
  onMouseLeave: () => resetCursor(),
}

/** A button that either opens a page (`href`) or glides the scene to a beat (`beat`). */
export function CtaLink({ cta, className, children }: { cta: Cta; className: string; children: ReactNode }) {
  const { goToSection, lenis } = useScrollApi()
  if (cta.beat) {
    const index = SECTIONS.findIndex((s) => s.id === cta.beat)
    // A real anchor, so it still works on the static (no-WebGL) home page;
    // on the 3D scene it glides to the beat instead of jumping.
    return (
      <a
        href={`#${cta.beat}`}
        {...hoverable}
        className={className}
        onClick={(event) => {
          if (!lenis || index < 0) return
          event.preventDefault()
          goToSection(index)
        }}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={cta.href ?? '/'} {...hoverable} className={className}>
      {children}
    </Link>
  )
}

export function Arrow() {
  return <ArrowRight aria-hidden="true" size={17} strokeWidth={2} className="scene-btn__arrow" />
}

/* Everything below is type set straight onto the scene. No panels, no glass,
   no boxes: hierarchy comes from size, weight and space. */

/* ── statement: a bold line and two doors ─────────────────────────────── */

function Statement({ aside }: { aside: Extract<Aside, { kind: 'statement' }> }) {
  return (
    <div className="pointer-events-auto">
      <p className="aside-statement"><Emphasis>{aside.text}</Emphasis></p>
      <div className="mt-8 flex flex-wrap gap-3">
        {aside.buttons.map((b, i) => (
          <CtaLink key={b.label} cta={b} className={`scene-btn ${i === 0 ? '' : 'scene-btn--dark'}`}>
            {b.label}
            <Arrow />
          </CtaLink>
        ))}
      </div>
    </div>
  )
}

/* ── detail: the description, first paragraph larger ──────────────────── */

function Detail({ aside }: { aside: Extract<Aside, { kind: 'detail' }> }) {
  return (
    <div>
      {aside.paragraphs.map((p, i) => (
        <p key={p.slice(0, 24)} className={i === 0 ? 'aside-lead' : 'aside-body'}>
          <Emphasis>{p}</Emphasis>
        </p>
      ))}
    </div>
  )
}

/* ── audiences: three buttons that open ───────────────────────────────────────────── */

/**
 * Three buttons, the same ones used everywhere else: black at rest, orange
 * while open. Pointing at one (or tabbing to it) opens its question and its
 * line of copy and closes the last, so the frame holds one thought at a time.
 * On phones there is no pointer, so all are orange and every question shows.
 */
function Audiences({ aside, compact }: { aside: Extract<Aside, { kind: 'audiences' }>; compact: boolean }) {
  const [open, setOpen] = useState(0)
  return (
    <ul className="doors pointer-events-auto">
      {aside.items.map((item, i) => (
        <li key={item.href} data-open={compact || open === i ? 'true' : 'false'}>
          <Link
            href={item.href}
            className="door"
            onMouseEnter={() => {
              setOpen(i)
              setCursor({ active: true })
            }}
            onMouseLeave={() => resetCursor()}
            onFocus={() => setOpen(i)}
          >
            <span className="scene-btn door__btn">
              {item.title}
              <Arrow />
            </span>
            <span className="door__more">
              <span>
                <span className="door__question"><Emphasis>{item.question}</Emphasis></span>
                {compact ? null : <span className="door__body"><Emphasis>{item.body}</Emphasis></span>}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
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

/* ── testimonials: what people say ───────────────────────────────────── */

function Testimonials({ aside }: { aside: Extract<Aside, { kind: 'testimonials' }> }) {
  // Never invent a quote. Until real ones are added (lib/sections.ts, beat 6)
  // the space is held by // comments.
  const slots = aside.items.length ? aside.items : [null, null]
  return (
    <div>
      <p className="aside-statement"><Emphasis>{aside.heading}</Emphasis></p>
      <ul className="voices">
        {slots.map((t, i) => (
          <li key={i}>
            {t ? (
              <>
                <p className="voices__quote">&ldquo;{t.quote}&rdquo;</p>
                <p className="voices__name">
                  {t.name}
                  {t.role ? `, ${t.role}` : ''}
                </p>
              </>
            ) : (
              <p className="template-note">{`// Testimonial ${i + 1}: short quote, then name and role`}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── form: let's connect ──────────────────────────────────────────────── */

function ConnectForm({ aside }: { aside: Extract<Aside, { kind: 'form' }> }) {
  const base = useId()
  const [sent, setSent] = useState(false)
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const data = new FormData(form)
    const lines = aside.fields.map((f) => `${f.label}: ${String(data.get(f.name) ?? '').trim()}`)
    // No form backend yet: the details open in the visitor's mail app.
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Let\u2019s Connect')}&body=${encodeURIComponent(lines.join('\n'))}`
    setSent(true)
  }
  return (
    <form onSubmit={onSubmit} noValidate className="scene-form pointer-events-auto">
      <p className="scene-form__heading">{aside.heading}</p>
      {aside.fields.map((f) => (
        <label key={f.name} htmlFor={`${base}-${f.name}`} className="scene-form__field">
          <span>{f.label}</span>
          <input
            id={`${base}-${f.name}`}
            name={f.name}
            type={f.type}
            autoComplete={f.autoComplete}
            required={f.name === 'name' || f.name === 'email'}
          />
        </label>
      ))}
      <button type="submit" {...hoverable} className="scene-btn scene-form__submit">
        {aside.submit}
        <Arrow />
      </button>
      {sent ? (
        <p role="status" className="aside-body">
          {CONTACT_EMAIL}
        </p>
      ) : null}
    </form>
  )
}

function renderAside(section: Section, compact: boolean) {
  const aside = section.aside
  if (!aside) return null
  switch (aside.kind) {
    case 'statement':
      return <Statement aside={aside} />
    case 'detail':
      return <Detail aside={aside} />
    case 'audiences':
      return <Audiences aside={aside} compact={compact} />
    case 'points':
      return <Points aside={aside} />
    case 'testimonials':
      return <Testimonials aside={aside} />
    case 'form':
      return <ConnectForm aside={aside} />
  }
}

/** Desktop: the column on the far side of the figure. */
export function BeatAside({ section, side }: { section: Section; side: 'left' | 'right' }) {
  if (!section.aside) return null
  return (
    <div
      className="story-col story-col--mid story-col--aside absolute hidden lg:block"
      style={{ [side]: 'var(--gutter)' }}
    >
      {renderAside(section, false)}
    </div>
  )
}

/** Static (no-WebGL) home: the content at every width. */
export function AsideBlock({ section }: { section: Section }) {
  return <div className="mt-8 max-w-xl">{renderAside(section, false)}</div>
}

/** Phones and tablets: the same content, inline under the left column. */
export function AsideInline({ section }: { section: Section }) {
  return <div className="mt-5 lg:hidden">{renderAside(section, true)}</div>
}
