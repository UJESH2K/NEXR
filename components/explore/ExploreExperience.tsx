'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  HeartHandshake,
  Lock,
  Sparkles,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import type { ExploreChapter, ExploreTopic } from '@/lib/explore'
import { setCursor, resetCursor } from '@/lib/cursorStore'
import { requestReturn } from '@/lib/returnStore'
import { RoomSky } from '@/components/site/RoomSky'
import { ClosingCta } from '@/components/site/ClosingCta'
import { melo } from '@/lib/melo/store'
import { MediaSlot } from '@/components/site/MediaSlot'
import type { MediaSlot as MediaSlotType } from '@/lib/content/types'

gsap.registerPlugin(ScrollTrigger)

/**
 * A room off the home experience.
 *
 * The page is built from a small kit of distinct sections rather than one
 * repeated block, so a long read keeps changing shape: a statement split for
 * the opening chapter, a framed image beside the middle one, a lit panel for
 * the last, then the room's own card set (a bento grid, a path of steps, or
 * audience cards). Nothing is numbered — every block is named.
 *
 * All motion is skipped under prefers-reduced-motion.
 */

const EASE = [0.16, 1, 0.3, 1] as const

const hoverable = {
  onMouseEnter: () => setCursor({ active: true }),
  onMouseLeave: () => resetCursor(),
}

type Neighbour = { slug: string; word: string; face: string }

/* ── helpers ────────────────────────────────────────────────────────────── */

/**
 * Split a paragraph into its first sentence and the rest. The first sentence
 * is set large (the line a skim-reader must get); the rest is supporting text.
 * Nothing is rewritten — it is the same copy, given a hierarchy.
 */
function splitLead(paragraph: string): [string, string] {
  const m = paragraph.match(/^(.+?[.?!])\s+(.+)$/s)
  return m ? [m[1], m[2]] : [paragraph, '']
}

/** A paragraph short enough to be a closing line is set as one. */
const isCoda = (paragraph: string, i: number, all: string[]) =>
  all.length > 1 && i === all.length - 1 && paragraph.length <= 110

const slotFor = (chapter: ExploreChapter): MediaSlotType | null =>
  chapter.media ?? (chapter.image ? { ref: '', shape: '4:3', src: chapter.image } : null)

/* ── hero media ─────────────────────────────────────────────────────────── */

function HeroMedia({ topic }: { topic: ExploreTopic }) {
  if (topic.video?.youtubeId) {
    return (
      <figure
        data-explore-art
        className="relative aspect-video w-full overflow-hidden rounded-[1.75rem] border border-white/10 shadow-2xl shadow-black/50"
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${topic.video.youtubeId}?rel=0`}
          title={topic.video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="pointer-events-auto absolute inset-0 h-full w-full border-0"
        />
      </figure>
    )
  }

  return (
    <div data-explore-art className="relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:ml-auto lg:max-w-none">
      <MediaSlot slot={{ ref: topic.heroRef ?? '', shape: '4:5', src: topic.hero }} tint={topic.tint} priority />
      <p className="absolute inset-x-6 bottom-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: topic.accent, boxShadow: `0 0 0 4px ${topic.accent}33` }}
        />
        <span className="font-display text-lg text-bone">{topic.word}</span>
      </p>
    </div>
  )
}

/* ── chapter copy ───────────────────────────────────────────────────────── */

function ChapterCopy({ chapter, accent }: { chapter: ExploreChapter; accent: string }) {
  const [first, ...others] = chapter.paragraphs
  const [lead, rest] = splitLead(first ?? '')
  return (
    <div>
      <p className="t-lead max-w-[46ch] text-bone/90">{lead}</p>
      {rest ? <p className="t-body mt-4 max-w-[60ch] text-sand/70">{rest}</p> : null}
      {others.map((paragraph, i) =>
        isCoda(paragraph, i + 1, chapter.paragraphs) ? (
          <p
            key={paragraph.slice(0, 24)}
            className="mt-7 max-w-[44ch] border-l-2 pl-5 font-display text-[clamp(1.15rem,1.7vw,1.375rem)] italic leading-[1.45] text-bone/90"
            style={{ borderColor: accent }}
          >
            {paragraph}
          </p>
        ) : (
          <p key={paragraph.slice(0, 24)} className="t-body mt-4 max-w-[60ch] text-sand/70">
            {paragraph}
          </p>
        ),
      )}
    </div>
  )
}

/** Picture on one side, copy on the other; the sides alternate down the page. */
function SplitChapter({ chapter, flip, topic }: { chapter: ExploreChapter; flip: boolean; topic: ExploreTopic }) {
  const slot = slotFor(chapter)
  return (
    <section id={chapter.id} className="room-chapter scroll-mt-28">
      <div className={`grid items-center gap-10 lg:gap-20 ${slot ? 'lg:grid-cols-2' : ''}`}>
        {slot ? (
          <div className={flip ? 'lg:order-2' : ''}>
            <MediaSlot slot={slot} tint={topic.tint} />
          </div>
        ) : null}
        <div className={flip ? 'lg:order-1' : ''}>
          <span aria-hidden="true" className="block h-[3px] w-12 rounded-full" style={{ backgroundColor: topic.accent }} />
          <h2 className="t-h2 mt-6 max-w-[20ch] text-bone">{chapter.heading}</h2>
          <div className="mt-7">
            <ChapterCopy chapter={chapter} accent={topic.accent} />
          </div>
        </div>
      </div>
    </section>
  )
}

/** A wide picture carrying the heading, then the copy in two columns. */
function WideChapter({ chapter, topic }: { chapter: ExploreChapter; topic: ExploreTopic }) {
  const slot = slotFor(chapter)!
  const [first, ...others] = chapter.paragraphs
  const [lead, rest] = splitLead(first ?? '')
  return (
    <section id={chapter.id} className="room-chapter scroll-mt-28">
      <div className="relative">
        <MediaSlot slot={slot} tint={topic.tint} className="min-h-[18rem] w-full" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-14">
          <h2 className="t-h2 max-w-[18ch] text-bone [text-shadow:0_2px_24px_rgb(0_0_0/0.5)]">{chapter.heading}</h2>
        </div>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <p className="t-lead max-w-[40ch] text-bone/90">{lead}</p>
        <div>
          {rest ? <p className="t-body max-w-[60ch] text-sand/70">{rest}</p> : null}
          {others.map((paragraph, i) =>
            isCoda(paragraph, i + 1, chapter.paragraphs) ? (
              <p
                key={paragraph.slice(0, 24)}
                className={`${rest ? 'mt-7' : ''} border-l-2 pl-5 font-display text-[clamp(1.15rem,1.7vw,1.375rem)] italic leading-[1.45] text-bone/90`}
                style={{ borderColor: topic.accent }}
              >
                {paragraph}
              </p>
            ) : (
              <p key={paragraph.slice(0, 24)} className="t-body mt-4 max-w-[60ch] text-sand/70">
                {paragraph}
              </p>
            ),
          )}
        </div>
      </div>
    </section>
  )
}

function Chapter({ chapter, i, topic }: { chapter: ExploreChapter; i: number; topic: ExploreTopic }) {
  if (slotFor(chapter)?.shape === '16:9') return <WideChapter chapter={chapter} topic={topic} />
  return <SplitChapter chapter={chapter} flip={i % 2 === 1} topic={topic} />
}

/* ── highlights: one component per layout ───────────────────────────────── */

const BENTO_ICONS = [UserRound, Lock, Compass, Sparkles]

function Bento({ topic }: { topic: ExploreTopic }) {
  const h = topic.highlights!
  return (
    <section className="room-chapter">
      <h2 className="t-h2 text-bone">{h.heading}</h2>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {h.items.map((item, i) => {
          const Icon = BENTO_ICONS[i % BENTO_ICONS.length]
          return (
            <li
              key={item.title}
              className="bento-card relative flex flex-col overflow-hidden rounded-[1.25rem] border border-white/10 bg-ink/60 p-6 md:p-7"
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${topic.accent}1c`, color: topic.accent }}
              >
                <Icon size={19} strokeWidth={1.6} />
              </span>
              <h3 className="t-h3 mt-6 text-bone">{item.title}</h3>
              <p className="t-small mt-3 text-sand/70">{item.body}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** These really are steps in order, so they are numbered. */
function Steps({ topic }: { topic: ExploreTopic }) {
  const h = topic.highlights!
  return (
    <section className="room-chapter">
      <h2 className="t-h2 max-w-[22ch] text-bone">{h.heading}</h2>
      <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
        <span
          aria-hidden="true"
          className="absolute left-6 right-6 top-6 hidden h-px md:block"
          style={{ background: `linear-gradient(90deg, ${topic.accent}, ${topic.accent}22)` }}
        />
        {h.items.map((item, i) => (
          <li key={item.title} className="relative">
            <span
              aria-hidden="true"
              className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 bg-abyss font-display text-[1.25rem] font-semibold"
              style={{ borderColor: topic.accent, color: topic.accent }}
            >
              {i + 1}
            </span>
            <h3 className="t-h3 mt-6 text-bone">{item.title}</h3>
            <p className="t-small mt-3 max-w-[38ch] text-sand/70">{item.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

const AUDIENCE_ICONS = [BriefcaseBusiness, GraduationCap, Stethoscope]

function Audiences({ topic }: { topic: ExploreTopic }) {
  const h = topic.highlights!
  return (
    <section className="room-chapter">
      <h2 className="t-h2 max-w-[22ch] text-bone">{h.heading}</h2>
      <ul className="mt-10 grid gap-5 lg:grid-cols-3">
        {h.items.map((item, i) => {
          const Icon = AUDIENCE_ICONS[i % AUDIENCE_ICONS.length]
          return (
            <li
              key={item.title}
              id={item.id}
              className="audience-card group relative flex scroll-mt-32 flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-ink/60"
            >
              {item.media ? (
                <MediaSlot slot={item.media} tint={topic.tint} className="!rounded-none !border-0 !shadow-none" />
              ) : null}
              <div className="flex flex-1 flex-col p-6 md:p-7">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full border"
                    style={{ borderColor: `${topic.accent}55`, color: topic.accent }}
                  >
                    <Icon size={18} strokeWidth={1.6} />
                  </span>
                  <h3 className="t-h3 text-bone">{item.title}</h3>
                </span>
                <p className="t-small mt-4 flex-1 text-sand/70">{item.body}</p>
                {item.cta ? (
                  <Link
                    href={item.cta.href}
                    {...hoverable}
                    className="mt-7 inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2.5 text-[14px] font-medium text-bone/85 transition-colors hover:border-ember hover:text-ember"
                  >
                    {item.cta.label}
                    <ArrowUpRight size={14} />
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ── the page ───────────────────────────────────────────────────────────── */

export function ExploreExperience({
  topic,
  next,
  prev,
}: {
  topic: ExploreTopic
  next: Neighbour
  prev: Neighbour
}) {
  const root = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const [activeChapter, setActiveChapter] = useState(topic.chapters[0]?.id)

  useGSAP(
    () => {
      const page = root.current
      if (!page) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const triggers: ScrollTrigger[] = []

      // One trigger drives both the progress bar and the chapter strip.
      let bounds: { id: string; top: number }[] = []
      let shown = topic.chapters[0]?.id

      const measure = () => {
        const top = window.scrollY
        bounds = topic.chapters
          .map((chapter) => {
            const node = page.querySelector<HTMLElement>(`#${chapter.id}`)
            return node ? { id: chapter.id, top: node.getBoundingClientRect().top + top } : null
          })
          .filter((entry): entry is { id: string; top: number } => entry !== null)
      }

      triggers.push(
        ScrollTrigger.create({
          trigger: page,
          start: 'top top',
          end: 'bottom bottom',
          onRefresh: measure,
          onUpdate: (self) => {
            if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`
            const line = window.scrollY + window.innerHeight * 0.45
            let reading: string | null = null
            for (const entry of bounds) if (entry.top <= line) reading = entry.id
            const active = reading ?? bounds[0]?.id
            if (active && active !== shown) {
              shown = active
              setActiveChapter(active)
            }
            melo.setChapter(reading)
          },
        }),
      )

      // No per-section fade-ins: content is simply there when you reach it.
      // The hero entrance is the page's one orchestrated moment.
      const art = page.querySelector<HTMLElement>('[data-explore-art] img')
      if (art) {
        gsap.to(art, {
          yPercent: -10,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom top', scrub: 1.1 },
        })
      }

      return () => {
        triggers.forEach((trigger) => trigger.kill())
        melo.setChapter(null)
      }
    },
    { scope: root, dependencies: [topic.slug] },
  )

  const highlights = topic.highlights
  const lede = Array.isArray(topic.lede) ? topic.lede : [topic.lede]
  const firstAnchor = topic.chapters[0]?.id ?? (highlights ? 'room-highlights' : undefined)

  return (
    <div ref={root} className="pointer-events-auto relative isolate bg-abyss">
      {/* Reading progress, just under the fixed header. */}
      <div className="pointer-events-none fixed inset-x-0 top-[4.6rem] z-[31] h-px bg-white/10">
        <div ref={progress} className="h-full origin-left scale-x-0" style={{ backgroundColor: topic.accent }} />
      </div>

      <RoomSky sky={topic.tint} accent={topic.accent} />

      {/* ── hero ─────────────────────────────────────────────────────── */}
      <header data-explore-hero className="room-section room-hero relative">
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="t-meta flex flex-wrap items-center gap-2 text-bone/55"
        >
          <Link href="/explore" {...hoverable} className="transition-colors hover:text-ember">
            Explore
          </Link>
          <span aria-hidden="true" className="text-bone/25">/</span>
          <span className="text-bone/85">{topic.word}</span>
        </motion.nav>

        <div className={`mt-8 grid gap-12 md:mt-12 lg:items-center lg:gap-20 ${topic.video?.youtubeId ? 'lg:grid-cols-[1fr_1.1fr]' : 'lg:grid-cols-[1.15fr_0.85fr]'}`}>
          <div data-tour="room-intro">
            {topic.mark ? (
              <motion.img
                src={topic.mark}
                alt=""
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
                className="mb-7 h-11 w-auto"
              />
            ) : null}

            {topic.eyebrow !== topic.word ? (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.12 }}
                className="t-kicker text-ember-soft"
              >
                {topic.eyebrow}
              </motion.p>
            ) : null}

            <motion.h1
              initial={{ opacity: 0, y: 36, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
              className="t-display mt-4 max-w-[16ch] text-bone"
            >
              {topic.title}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.32 }}
              className="mt-8 max-w-[52ch]"
            >
              {lede.map((paragraph, i) => {
                if (i > 0) {
                  return (
                    <p key={paragraph.slice(0, 24)} className="t-body mt-4 text-sand/70">
                      {paragraph}
                    </p>
                  )
                }
                const [lead, rest] = splitLead(paragraph)
                return (
                  <div key={paragraph.slice(0, 24)}>
                    <p className="t-lead text-bone/90">{lead}</p>
                    {rest ? <p className="t-body mt-4 text-sand/70">{rest}</p> : null}
                  </div>
                )
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Link href="/contact" {...hoverable} className="btn-primary group">
                Book a demo
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              {firstAnchor ? (
                <a href={`#${firstAnchor}`} {...hoverable} className="btn-ghost group">
                  {topic.readMoreLabel ?? 'Keep Reading'}
                  <ArrowRight size={14} className="rotate-90 transition-transform group-hover:translate-y-0.5" />
                </a>
              ) : null}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 36, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.35 }}
          >
            <HeroMedia topic={topic} />
          </motion.div>
        </div>
      </header>

      {/* ── in this room: the page at a glance ───────────────────────── */}
      {topic.chapters.length > 0 ? (
        <nav aria-label="In this room" data-tour="room-chapters" className="room-section">
          <p className="t-meta text-bone/50">In this room</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {topic.chapters.map((chapter) => {
              const active = chapter.id === activeChapter
              return (
                <li key={chapter.id}>
                  <a
                    href={`#${chapter.id}`}
                    {...hoverable}
                    aria-current={active ? 'true' : undefined}
                    className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-white/10 bg-ink/50 p-5 transition-colors hover:border-white/25"
                  >
                    <span className="font-display text-[1.125rem] leading-snug text-bone/90 transition-colors group-hover:text-bone">
                      {chapter.navLabel ?? chapter.heading}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      size={16}
                      className="mt-1 shrink-0 rotate-90 transition-transform group-hover:translate-y-0.5"
                      style={{ color: topic.accent }}
                    />
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>
      ) : null}

      {topic.band ? (
        <div className="room-section">
          <MediaSlot slot={topic.band} tint={topic.tint} className="w-full" />
        </div>
      ) : null}

      {/* ── chapters and cards ───────────────────────────────────────── */}
      <div className="room-section">
        {topic.chapters.map((chapter, i) => (
          <Chapter key={chapter.id} chapter={chapter} i={i} topic={topic} />
        ))}

        {highlights ? (
          <div id="room-highlights" className="scroll-mt-28">
            {highlights.layout === 'bento' ? <Bento topic={topic} /> : null}
            {highlights.layout === 'steps' ? <Steps topic={topic} /> : null}
            {highlights.layout === 'audiences' ? <Audiences topic={topic} /> : null}
          </div>
        ) : null}
      </div>

      {/* ── quote ────────────────────────────────────────────────────── */}
      {topic.quote ? (
        <section data-melo-cue="quote" className="room-section room-band relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ background: `radial-gradient(50% 70% at 50% 50%, ${topic.accent}18, transparent 72%)` }}
          />
          <figure className="mx-auto max-w-3xl text-center">
            <HeartHandshake aria-hidden="true" size={26} strokeWidth={1.4} className="mx-auto" style={{ color: topic.accent }} />
            <blockquote
              className="t-quote mt-6 text-bone/90"
            >
              {topic.quote}
            </blockquote>
          </figure>
        </section>
      ) : null}

      {/* ── keep exploring ───────────────────────────────────────────── */}
      <section className="room-section">
        <div className="flex flex-col gap-5 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="t-h3 text-bone">
            Keep exploring
          </h2>
          <ul className="flex flex-wrap gap-3">
            {topic.deeper.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  {...hoverable}
                  className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-3 text-[14px] font-medium text-bone/85 transition-colors hover:border-ember hover:text-ember"
                >
                  {link.label}
                  <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── closing ──────────────────────────────────────────────────── */}
      <div className="room-section">
        <ClosingCta accent={topic.accent} tint={topic.tint} />
      </div>

      {/* ── the rest of the tour ─────────────────────────────────────── */}
      <footer className="room-section room-section--end safe-bottom">
        <div data-tour="room-next" data-melo-cue="end" className="grid gap-4 sm:grid-cols-2">
          {[
            { n: prev, label: 'Previous room', dir: 'prev' as const },
            { n: next, label: 'Next room', dir: 'next' as const },
          ].map(({ n, label, dir }) => (
            <Link
              key={dir}
              href={`/explore/${n.slug}`}
              {...hoverable}
              className={`group flex items-center gap-4 rounded-2xl border border-white/10 bg-ink/40 p-5 transition-colors hover:border-white/25 md:p-6 ${
                dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''
              }`}
            >
              <img
                src={n.face}
                alt=""
                loading="lazy"
                className="h-12 w-12 shrink-0 rounded-full border border-white/15 object-cover transition-transform group-hover:scale-105 md:h-14 md:w-14"
              />
              <span className="min-w-0">
                <span className="block text-[13px] text-bone/45">{label}</span>
                <span className="mt-1 block font-display text-xl text-bone transition-colors group-hover:text-ember md:text-2xl">
                  {n.word}
                </span>
              </span>
            </Link>
          ))}
        </div>

        <div className="page-end mt-6">
          <Link href="/" onClick={requestReturn} {...hoverable} className="end-btn group">
            <ArrowLeft size={15} className="shrink-0 transition-transform group-hover:-translate-x-1" />
            Back to the experience
          </Link>
          <Link href="/explore" {...hoverable} className="end-btn group">
            All rooms
            <ArrowRight size={15} className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </footer>
    </div>
  )
}
