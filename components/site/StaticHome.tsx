'use client'

import { Arrow, AsideBlock, CtaLink } from '@/components/overlay/BeatAside'

import { Emphasis } from '@/components/ui/Emphasis'
import { SECTIONS } from '@/lib/sections'

/**
 * The non-3D home page: served when the visitor has asked for reduced motion or
 * the browser can't give us a WebGL context.
 *
 * It is rendered straight from `SECTIONS`, the same array the scene reads, so
 * the two versions of the page cannot say different things. The copy used to be
 * written out here by hand and had drifted several beats behind the scene by
 * the time anyone noticed, which is the whole argument for driving it from the
 * data: only the delivery differs, which is the difference between a fallback
 * and a downgrade.
 *
 * Like the scene, it opens on beat 01 — there is no separate title frame.
 *
 * Panel artwork is not loaded here. The ground is the scene's own dark brown and
 * the type classes are the scene's, so both versions look like one site.
 */
export function StaticHome() {
  return (
    <div className="static-home safe-bottom pointer-events-auto min-h-svh px-5 pb-20 pt-28 sm:px-6 md:px-10 md:pb-24 md:pt-32">
      {SECTIONS.map((section, i) => {
        const Heading = i === 0 ? 'h1' : 'h2'

        return (
          <section
            key={section.id}
            id={section.id}
            className={
              i === 0
                ? 'mx-auto max-w-5xl'
                : 'mx-auto mt-24 max-w-5xl border-t border-white/10 pt-14'
            }
          >
            {section.eyebrow ? <p className="beat-eyebrow">{section.eyebrow}</p> : null}

            {section.kicker ? (
              <p className="beat-lead">
                <Emphasis>{section.kicker}</Emphasis>
              </p>
            ) : null}

            <Heading
              className="beat-title"
            >
              <Emphasis>{section.headline}</Emphasis>
            </Heading>

            {section.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="beat-body">
                <Emphasis>{paragraph}</Emphasis>
              </p>
            ))}

            {section.aside ? <AsideBlock section={section} /> : null}

            {section.cta ? (
              <div className="mt-9">
                <CtaLink cta={section.cta} className="scene-btn">
                  {section.cta.label}
                  <Arrow out={section.cta.newTab} />
                </CtaLink>
              </div>
            ) : null}
          </section>
        )
      })}
    </div>
  )
}
