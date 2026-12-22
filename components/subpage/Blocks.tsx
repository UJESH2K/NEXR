import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import {
  SUBPAGE_HREFS,
  SUBPAGE_LABELS,
  type ChecklistBlock,
  type ClosingBlock,
  type Figure,
  type FeaturesBlock,
  type HeroBlock,
  type ListBlock,
  type RelatedBlock,
  type SplitBlock,
  type StepsBlock,
  type StoryBlock,
} from '@/lib/content/subpages'
import { ActionButton } from './ActionButton'
import { Campfire } from './Campfire'
import { Emphasis } from '@/components/ui/Emphasis'
import { pictureFor } from './assets'
import { ClosingLine } from './ClosingLine'
import { GatherChecklist } from './GatherChecklist'

/**
 * One component per block kind. Words only ever come in through props from
 * lib/content/subpages.ts; no copy is written in this file.
 */

/** Sentence case for kickers the script sets in capitals; acronyms survive. */
const KEEP = new Set(['VR', 'NEXR'])
export function sentenceCase(text: string) {
  const lower = text
    .split(/(\s+)/)
    .map((word) => (KEEP.has(word.replace(/[^A-Za-z]/g, '')) ? word : word.toLowerCase()))
    .join('')
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/** `// comment` lines for missing content. Shown in every build: the client wants to see the gaps. */
function Todo({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <div className={`sp-todo ${className}`}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  )
}

/** A fixed-ratio picture: the image if it has landed, otherwise the cream ground and a // note. */
function Picture({
  src,
  sizes,
  className = '',
  priority,
  todo,
}: {
  src?: string
  sizes: string
  className?: string
  priority?: boolean
  todo?: string
}) {
  const file = src ? pictureFor(src) : undefined
  return (
    <div className={`sp-picture ${className}`}>
      {file ? (
        <Image src={file} alt="" fill sizes={sizes} priority={priority} className="sp-picture__img" />
      ) : (
        <p className="sp-picture__todo">{todo ?? '// Image'}</p>
      )}
    </div>
  )
}

/** The one person standing at the world image's left edge, on a soft contact shadow. */
function FigureImage({ figure }: { figure: Figure }) {
  const file = pictureFor(figure.src)
  if (!file) return null
  return (
    <div className={`sp-figure${figure.flip ? ' sp-figure--flip' : ''}`}>
      <Image
        src={file}
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 320px, 45vw"
        className="sp-figure__img"
      />
    </div>
  )
}

// ── hero ──────────────────────────────────────────────────────────────────

export function Hero({ block, name }: { block: HeroBlock; name: string }) {
  const headline = block.sentenceCase ? sentenceCase(block.headline) : block.headline
  return (
    <section className="sp-hero" aria-labelledby="sp-title">
      <div className="sp-hero__copy">
        <p className="sp-hero__name">{name}</p>
        <h1 id="sp-title" className={`sp-hero__title${headline.length > 60 ? ' sp-hero__title--long' : ''}`}>
          {/* A short headline of several sentences breaks between them, never inside one. */}
          {headline.length <= 40
            ? headline.split(/(?<=\.)\s+/).map((sentence) => (
                <span key={sentence} className="block">
                  <Emphasis>{sentence}</Emphasis>{' '}
                </span>
              ))
            : <Emphasis>{headline}</Emphasis>}
        </h1>
        {block.sub ? <p className="sp-hero__sub"><Emphasis>{block.sub}</Emphasis></p> : null}
        <div className="sp-hero__actions" id={block.actionsId}>
          {block.actions.map((action) => (
            <ActionButton key={action.label} action={action} />
          ))}
        </div>
        {block.note ? <p className="sp-hero__note"><Emphasis>{block.note}</Emphasis></p> : null}
      </div>

      <div className="sp-collage">
        <Picture src={block.world} priority className="sp-collage__world" sizes="(min-width: 1024px) 52vw, 92vw" />
        {pictureFor(block.world)?.includes('/world/gathering.webp') ? <Campfire /> : null}
        <FigureImage figure={block.figure} />
      </div>
    </section>
  )
}

// ── story ─────────────────────────────────────────────────────────────────

export function Story({ block }: { block: StoryBlock }) {
  return (
    <section className="sp-band sp-band--alt sp-story">
      <div className="sp-wrap sp-story__inner">
        {/* The path from alone to at ease; it draws itself as you read down. */}
        <svg className="sp-story__path" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M26 40 C 26 92, 74 78, 74 138 S 40 190, 40 250" vectorEffect="non-scaling-stroke" />
        </svg>
        {block.panels.map((panel, i) => (
          <div key={panel.line} className={`sp-story__panel${i === block.panels.length - 1 ? ' sp-story__panel--turn' : ''}`}>
            <Picture src={panel.image} className="sp-story__pic" sizes="(min-width: 900px) 48vw, 92vw" />
            <p className="sp-story__line"><Emphasis>{panel.line}</Emphasis></p>
          </div>
        ))}
      </div>
    </section>
  )
}

// ── features ──────────────────────────────────────────────────────────────

function People({ people }: { people: string[] }) {
  const list = people.map(pictureFor).filter((src): src is string => Boolean(src))
  if (!list.length) return <Picture sizes="30vw" className="sp-feature__pic" />
  return (
    <div className="sp-picture sp-feature__pic sp-avatars">
      {list.map((src, i) => (
        <div key={src} className={`sp-avatars__one sp-avatars__one--${i + 1}`}>
          <Image src={src} alt="" fill sizes="(min-width: 1024px) 140px, 30vw" className="sp-figure__img" />
        </div>
      ))}
    </div>
  )
}

export function Features({ block }: { block: FeaturesBlock }) {
  return (
    <section className="sp-band" aria-labelledby="sp-features">
      <div className="sp-wrap">
        <h2 id="sp-features" className="sp-h2">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <ul className="sp-features">
          {block.items.map((item) => (
            <li key={item.title} className="sp-feature">
              {'scene' in item.image ? (
                <Picture src={item.image.scene} sizes="(min-width: 1024px) 30vw, 92vw" className="sp-feature__pic" />
              ) : (
                <People people={item.image.people} />
              )}
              <h3 className="sp-feature__title"><Emphasis>{item.title}</Emphasis></h3>
              <p className="sp-feature__text"><Emphasis>{item.text}</Emphasis></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── steps ─────────────────────────────────────────────────────────────────

export function Steps({ block }: { block: StepsBlock }) {
  return (
    <section className="sp-band sp-steps-band" aria-labelledby="sp-steps">
      <div className="sp-wrap">
        <h2 id="sp-steps" className="sp-h2 sp-steps__heading">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <ol className="sp-steps">
          {block.steps.map((step, i) => {
            const file = pictureFor(step.image)
            return (
              <li key={step.label} className="sp-step">
                <div className="sp-step__pic">
                  {file ? (
                    <Image src={file} alt="" fill sizes="(min-width: 900px) 24vw, 80vw" className="sp-step__img" />
                  ) : (
                    <p className="sp-picture__todo">{'// Image'}</p>
                  )}
                </div>
                <p className="sp-step__label">
                  <span className="sp-step__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="sp-step__name">{step.label}</span>
                </p>
              </li>
            )
          })}
        </ol>
        <div className="sp-steps__foot">
          {block.action ? <ActionButton action={block.action} /> : null}
          {block.note ? <p className="sp-steps__note">{block.note}</p> : null}
        </div>
        {block.video ? (
          block.video.youtubeId ? (
            <div className="sp-picture sp-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${block.video.youtubeId}?rel=0`}
                title={block.video.title}
                loading="lazy"
                allow="encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <Todo lines={[block.video.todo]} />
          )
        ) : null}
      </div>
    </section>
  )
}

// ── checklist ─────────────────────────────────────────────────────────────

export function Checklist({ block }: { block: ChecklistBlock }) {
  const people = (block.people ?? []).map(pictureFor).filter((src): src is string => Boolean(src))
  return (
    <section className="sp-band" aria-labelledby="sp-check">
      <div className="sp-wrap sp-check">
        <h2 id="sp-check" className="sp-h2 sp-check__heading">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <GatherChecklist items={block.items} people={people} />
        <div className="sp-check__outro">
          <p className="sp-check__yes"><Emphasis>{block.outro}</Emphasis></p>
          {block.outroBody ? <p className="sp-check__body"><Emphasis>{block.outroBody}</Emphasis></p> : null}
          {block.action ? <ActionButton action={block.action} /> : null}
        </div>
      </div>
    </section>
  )
}

// ── split ─────────────────────────────────────────────────────────────────

export function Split({ block, flip }: { block: SplitBlock; flip: boolean }) {
  return (
    <section className={`sp-band sp-split${flip ? ' sp-split--flip' : ''}`}>
      <div className="sp-wrap sp-split__grid">
        <div className="sp-split__copy">
          {block.text ? <h2 className="sp-split__text"><Emphasis>{block.text}</Emphasis></h2> : null}
          {block.body ? <p className="sp-split__body"><Emphasis>{block.body}</Emphasis></p> : null}
          {block.todo ? <Todo lines={block.todo} /> : null}
        </div>
        <Picture
          src={block.image}
          todo={block.imageTodo}
          className="sp-split__pic"
          sizes="(min-width: 1024px) 44vw, 92vw"
        />
      </div>
    </section>
  )
}

// ── list ──────────────────────────────────────────────────────────────────

export function List({ block }: { block: ListBlock }) {
  return (
    <section className="sp-band sp-band--alt" aria-labelledby="sp-list">
      <div className="sp-wrap">
        <h2 id="sp-list" className="sp-h2">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <ul className="sp-list">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ── closing ───────────────────────────────────────────────────────────────

export function Closing({ block }: { block: ClosingBlock }) {
  return (
    <section className="sp-closing">
      <ClosingLine line={block.line} guest={block.guest ? pictureFor(block.guest) : undefined} />
    </section>
  )
}

// ── related ───────────────────────────────────────────────────────────────

export function Related({ block }: { block: RelatedBlock }) {
  return (
    <nav className="sp-band sp-related" aria-label="Related pages">
      <div className="sp-wrap sp-related__grid">
        {block.groups.map((group) => (
          <div key={group.heading}>
            <h2 className="sp-related__heading"><Emphasis>{group.heading}</Emphasis></h2>
            <ul className="sp-related__list">
              {group.links.map((key) => (
                <li key={key}>
                  <Link href={SUBPAGE_HREFS[key]} className="sp-related__link">
                    <span><Emphasis>{SUBPAGE_LABELS[key]}</Emphasis></span>
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.6} className="sp-related__arrow" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}
