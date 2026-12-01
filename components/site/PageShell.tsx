import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { sectionById } from '@/lib/sections'
import { requestReturn } from '@/lib/returnStore'
import { PageFade } from './PageFade'
import { GsapRouteMotion } from './GsapRouteMotion'
import { RoomSky } from './RoomSky'
import { ClosingCta } from './ClosingCta'

/**
 * The frame for the interior pages (Approach, Trust, Let's Talk).
 *
 * A held title over a wide, cinematic image band, then the page's own
 * sections, then the shared closing block and the way back. The colours and
 * the band image come from the page's beat on the home scene, so a page reads
 * as the inside of the beat that linked to it.
 */
export function PageShell({
  eyebrow,
  kicker,
  title,
  lede,
  beatId,
  image,
  actions,
  closing = true,
  children,
}: {
  eyebrow: string
  /** A quieter line that sets up the title, where the document writes one. */
  kicker?: string
  title: string
  lede?: string
  beatId: string
  /** Overrides the beat's own image for the band. */
  image?: string
  actions?: ReactNode
  /** The shared closing block. Off on the contact page, which is that block. */
  closing?: boolean
  children: ReactNode
}) {
  const section = sectionById(beatId)
  const hero = image ?? section.images[0]

  return (
    <PageFade>
      <GsapRouteMotion>
        <article className="safe-bottom pointer-events-auto relative isolate min-h-svh overflow-hidden bg-abyss px-5 pb-20 pt-28 sm:px-6 md:px-10 md:pb-28 md:pt-36">
          <RoomSky sky={section.sky} accent={section.accent} />

          <header data-tour="page-intro" className="mx-auto max-w-6xl">
            <p data-route-eyebrow className="t-kicker flex items-center gap-2.5 text-ember-soft">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember shadow-[0_0_0_4px_rgb(255_121_1/0.2)]" />
              {eyebrow}
            </p>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-20">
              <div>
                {kicker ? (
                  <p data-route-lede className="t-kicker mb-4 text-bone/60">
                    {kicker}
                  </p>
                ) : null}
                <h1
                  data-route-title
                  className="t-display max-w-[18ch] text-bone"
                >
                  {title}
                </h1>
              </div>
              {lede || actions ? (
                <div className="lg:pb-2">
                  {lede ? <Lede text={lede} /> : null}
                  {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
                </div>
              ) : null}
            </div>
          </header>

          <div
            data-route-media
            className="relative mx-auto mt-12 aspect-[16/10] max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-black/40 md:mt-16 md:aspect-[2.4/1]"
            style={{ backgroundImage: `linear-gradient(135deg, ${section.sky[0]}, ${section.sky[1]})` }}
          >
            {hero ? (
              <Image
                src={hero}
                alt=""
                fill
                priority
                className="object-cover opacity-90 mix-blend-luminosity"
                sizes="(min-width: 1024px) 1200px, 100vw"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-r from-void/60 via-transparent to-void/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-1 w-1/4 bg-ember" />
          </div>

          <div className="mx-auto mt-16 max-w-6xl md:mt-24">{children}</div>

          {closing ? <ClosingCta accent={section.accent} tint={section.sky} className="mx-auto mt-20 max-w-6xl md:mt-28" /> : null}

          <footer className="page-end mx-auto mt-10 max-w-6xl">
            <Link href="/" onClick={requestReturn} className="end-btn group">
              <ArrowLeft size={15} className="shrink-0 transition-transform group-hover:-translate-x-1" />
              Back to the experience
            </Link>
            <Link href="/explore" className="end-btn group">
              Explore every room
              <ArrowUpRight size={15} className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </footer>
        </article>
      </GsapRouteMotion>
    </PageFade>
  )
}

/** First sentence large, the rest as supporting text — same words, clearer order. */
function Lede({ text }: { text: string }) {
  const m = text.match(/^(.+?[.?!])\s+(.+)$/s)
  const [lead, rest] = m ? [m[1], m[2]] : [text, '']
  return (
    <div data-route-lede className="max-w-[50ch]">
      <p className="t-lead text-bone/90">{lead}</p>
      {rest ? <p className="t-body mt-4 text-sand/70">{rest}</p> : null}
    </div>
  )
}

/** A section heading used inside the pages, so every page sets them alike. */
export function SectionHeading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h2
      data-beat-heading
      className={`t-h2 text-bone ${className}`}
    >
      {children}
    </h2>
  )
}
