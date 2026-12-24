'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'

/**
 * The questions, with a group beside them. Every person starts as a soft
 * shadow; ticking a question brings one of them in. By the last tick the
 * reader is looking at a circle of people: "You're not alone", shown rather
 * than said.
 */
export function GatherChecklist({
  items,
  people,
  heading,
  outro,
}: {
  items: string[]
  people: string[]
  heading: ReactNode
  outro: ReactNode
}) {
  const [ticked, setTicked] = useState<boolean[]>(() => items.map(() => false))
  // People arrive in order, whichever questions are ticked.
  const count = ticked.filter(Boolean).length

  return (
    <div className="sp-gather" data-people={people.length ? 'true' : undefined}>
      <div className="sp-gather__words">
        {heading}
        <ul className="sp-check__list">
        {items.map((item, i) => (
          <li key={item}>
            <label className="sp-check__row">
              <input
                type="checkbox"
                className="sp-check__input"
                name={`check-${i + 1}`}
                checked={ticked[i]}
                onChange={(event) => {
                  const on = event.target.checked
                  setTicked((all) => all.map((value, k) => (k === i ? on : value)))
                }}
              />
              <span className="sp-check__box" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <span className="sp-check__text">{item}</span>
            </label>
          </li>
        ))}
        </ul>
        {outro}
      </div>
      {people.length ? (
        <div className="sp-circle" aria-hidden="true">
          <span className="sp-circle__ground" />
          {people.map((src, i) => (
            <span key={src} className={`sp-circle__one sp-circle__one--${i + 1}`} data-here={i < count ? 'true' : undefined}>
              <Image src={src} alt="" fill sizes="220px" className="sp-cutout" />
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}
