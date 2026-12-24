'use client'

import { useEffect, useRef, useState } from 'react'
import { Emphasis } from '@/components/ui/Emphasis'
import { SECTIONS, type Section } from '@/lib/sections'
import { measurePhone } from '@/lib/phoneFrame'
import { useScrollSnapshot } from '@/lib/useScrollSnapshot'
import { AudienceList } from './Audiences'
import { ConnectDetails } from './ConnectDetails'
import { Arrow, AsideInline, BeatAside, CtaLink } from './BeatAside'

/**
 * The words: the per-beat copy.
 *
 * **There is no opening title frame.** The page used to hold on a hero — the
 * figure, the room and one line — with scrolling locked until Explore was
 * pressed. The script now opens on beat 01 itself, so the hold, its button and
 * the handover that moved beat 01's copy out of the wordmark's way are all
 * gone: the first beat is simply the first thing on the page.
 *
 * **Each beat appears as one block, in one motion.** The copy is driven by
 * document scroll with a snap, exactly as the rest of the scene is — this file
 * only decides how a beat looks once it has arrived. It fades up as a whole
 * column (see `.beat-layer` in globals.css) rather than animating its parts on
 * separate delays, and the swap between two beats is sequential rather than a
 * crossfade: the outgoing block clears before the incoming one starts, so two
 * paragraphs of different lengths never interleave in the same place.
 *
 * **Every beat is mounted at once**, with visibility rather than mounting doing
 * the work. That keeps the hidden blocks out of the tab order and the
 * accessibility tree, and it means no layout or font work happens at the moment
 * of a swap.
 *
 * **The copy column is pinned left at every beat.** It used to alternate sides.
 * The figure gestures to her left at every pose, so on the beats where the text
 * sat on the right she was pointing away from the thing she was introducing.
 * Alternation is a nice idea that this particular character cannot support.
 */


function Beat({ section, visible, index }: { section: Section; visible: boolean; index: number }) {
  // On MeloWorld and MeloVR the name is the big word in the scene, so the left
  // column leads with the script's tagline and the name stays for screen
  // readers (and phones, where the big word is not drawn).
  const named = Boolean(section.bigWord && section.kicker)
  const long = section.headline.length > 34
  const connect = section.id === 'connect'
  // The audience being shown (beat 04 only).
  const [at, setAt] = useState(0)

  return (
    <div
      className="beat-layer"
      data-visible={visible ? 'true' : 'false'}
      data-beat-index={index}
      id={connect ? 'connect' : undefined}
    >
      {/* Left column: the beat's own words, set straight onto the scene. */}
      <div className="story-col story-col--mid absolute" style={{ left: 'var(--gutter)' }}>
        {section.eyebrow ? <p className="beat-eyebrow">{section.eyebrow}</p> : null}

        {named ? (
          <>
            <h2 className="beat-title beat-title--name"><Emphasis>{section.headline}</Emphasis></h2>
            <p className="beat-title beat-title--tagline"><Emphasis>{section.kicker ?? ''}</Emphasis></p>
          </>
        ) : (
          <h2 className={`beat-title ${long ? 'beat-title--long' : ''}`}><Emphasis phrase={connect ? 'Connect' : undefined}>{section.headline}</Emphasis></h2>
        )}

        {connect ? <ConnectDetails /> : null}
        {section.aside?.kind === 'audiences' ? <AudienceList items={section.aside.items} at={at} pick={setAt} /> : null}

        {section.body.map((paragraph, i) => (
          <p key={paragraph.slice(0, 24)} className={i === 0 && section.body.length > 1 ? 'beat-lead' : 'beat-body'}>
            <Emphasis>{paragraph}</Emphasis>
          </p>
        ))}

        {/* Below 1024px there is no right column, so its content is drawn
            here instead — never both at once. */}
        {section.aside ? <AsideInline section={section} at={at} /> : null}

        {section.cta ? (
          <CtaLink cta={section.cta} className="scene-btn beat-cta mt-8">
            {section.cta.label}
            <Arrow out={section.cta.newTab} />
          </CtaLink>
        ) : null}

      </div>

      <BeatAside section={section} at={at} />
    </div>
  )
}

/**
 * Phones only: how much height the words need. Every section's column is
 * measured at its natural height; the tallest one sets the line where the
 * words begin, in all of them, and the figure gets the rest of the screen.
 */
function usePhoneFrame() {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = layer.current
    if (!node) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = node
      if (width >= 1024 || width > height) return node.style.removeProperty('--phone-top')
      node.dataset.measuring = ''
      const words = Math.max(...[...node.querySelectorAll<HTMLElement>('.story-col--mid:not(.story-col--aside)')].map((col) => col.offsetHeight))
      delete node.dataset.measuring
      node.style.setProperty('--phone-top', `${measurePhone(width, height, words + 14)}px`)
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  return layer
}

export function StoryOverlay() {
  const { activeCard } = useScrollSnapshot()
  const layer = usePhoneFrame()

  return (
    <div ref={layer} className="overlay-layer fixed inset-0" style={{ zIndex: 'var(--z-overlay)' }}>
      {SECTIONS.map((section, index) => (
        <Beat key={section.id} section={section} index={index} visible={index === activeCard} />
      ))}
    </div>
  )
}
