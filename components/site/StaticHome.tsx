'use client'

import { Arrow, AsideBlock, CtaLink } from '@/components/overlay/BeatAside'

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
 * Panel artwork is intentionally not loaded here; the beat's own sky gradient
 * stands in, so a missing image can't produce a column of broken pictures.
 */
export function StaticHome() {
  return (
    <div className="safe-bottom pointer-events-auto min-h-svh bg-void px-5 pb-20 pt-28 sm:px-6 md:px-10 md:pb-24 md:pt-32">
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
            <p className="eyebrow">
              {section.eyebrow ?? section.word}
            </p>

            {section.kicker ? (
              <p className="mt-5 text-xl leading-relaxed text-sand/70">
                {section.kicker}
              </p>
            ) : null}

            <Heading
              className={`display mt-3 text-balance text-bone ${
                i === 0
                  ? 'text-[clamp(2.2rem,6vw,4.25rem)]'
                  : 'text-[clamp(1.8rem,4.6vw,3.2rem)]'
              }`}
            >
              {section.headline}
            </Heading>

            {section.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-5 max-w-2xl leading-relaxed text-sand/70">
                {paragraph}
              </p>
            ))}

            {section.aside ? <AsideBlock section={section} /> : null}

            {section.cta ? (
              <div className="mt-9">
                <CtaLink cta={section.cta} className="scene-btn">
                  {section.cta.label}
                  <Arrow />
                </CtaLink>
              </div>
            ) : null}
          </section>
        )
      })}
    </div>
  )
}
