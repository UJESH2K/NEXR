import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import { Skeleton } from '@/components/ui/Skeleton'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react'

import {
  SUBPAGE_HREFS,
  SUBPAGE_LABELS,
  type ChecklistBlock,
  type ColumnsBlock,
  type FaqBlock,
  type Ground,
  type HeroBlock,
  type IconsBlock,
  type ImagineBlock,
  type InviteBlock,
  type MissingBlock,
  type NoticeBlock,
  type ProcessBlock,
  type RelatedBlock,
  type Side,
  type StatsBlock,
  type StepsBlock,
  type ThoughtsBlock,
  type Tile,
  type TilesBlock,
  type WelcomeBlock,
} from '@/lib/content/subpages'
import { Emphasis, whole } from '@/components/ui/Emphasis'
import { ActionButton } from './ActionButton'
import { CountUp } from './CountUp'
import { GatherChecklist } from './GatherChecklist'
import { Rail } from './Rail'
import { Lens } from './Lens'
import { Trail } from './Trail'
import { Sparks } from './Sparks'
import { WorldCard } from './WorldCards'
import { pictureFor } from './assets'

/**
 * One component per block kind. Words only ever come in through props from
 * lib/content/pages; no copy is written in this file. Styles: app/subpages.css.
 *
 * Only headings and large statements get lifted words (<Emphasis>). Running text
 * stays plain (NEXR, 24 Dec 2026).
 */

/** Sentence case for lines the script sets in capitals; our names and acronyms survive. */
const KEEP: Record<string, string> = { VR: 'VR', NEXR: 'NEXR', MELOVR: 'MeloVR', MELOWORLD: 'MeloWorld' }
export function sentenceCase(text: string) {
  const lower = text
    .split(/(\s+)/)
    .map((word) => {
      const bare = word.replace(/[^A-Za-z]/g, '')
      return KEEP[bare] ? word.replace(bare, KEEP[bare]) : word.toLowerCase()
    })
    .join('')
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}
const say = (text: string, block: { sentenceCase?: boolean }) => (block.sentenceCase ? sentenceCase(text) : text)

const ground = (value: Ground = 'cream') => `sp-band sp-band--${value}`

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

/** A fixed-ratio picture: the image if it has landed, otherwise a // note on the cream ground. */
function Picture({ src, sizes, className = '', focus }: { src?: string; sizes: string; className?: string; focus?: string }) {
  const file = src ? pictureFor(src) : undefined
  return (
    <div className={`sp-picture ${className}`}>
      {file ? (
        <>
          <Skeleton />
          <Image src={file} alt="" fill sizes={sizes} style={{ objectPosition: focus }} className="sp-picture__img" />
        </>
      ) : (
        <p className="sp-picture__todo">{'// Image'}</p>
      )}
    </div>
  )
}

function Heading({ over, text, intro }: { over?: string; text?: string; intro?: string[] }) {
  if (!over && !text) return null
  return (
    <header className="sp-head">
      {over ? <p className="sp-over">{over}</p> : null}
      {text ? (
        <h2 className="sp-h2">
          <Emphasis>{text}</Emphasis>
        </h2>
      ) : null}
      {intro?.map((line) => (
        <p key={line.slice(0, 24)} className="sp-intro">
          {line}
        </p>
      ))}
    </header>
  )
}

/** A cut-out picture at its own proportions, standing on the foot of its box. */
function Cutout({ src, sizes, className = '', priority }: { src: string; sizes: string; className?: string; priority?: boolean }) {
  const file = pictureFor(src)
  return (
    <span className={className}>
      {file ? (
        <>
          <Skeleton />
          <Image src={file} alt="" fill sizes={sizes} priority={priority} className="sp-cutout" />
        </>
      ) : (
        <span className="sp-picture__todo">{'// Image'}</span>
      )}
    </span>
  )
}

// ── hero ──────────────────────────────────────────────────────────────────

function HeroSide({ side, place }: { side: Side; place: 'left' | 'right' }) {
  return (
    <div className={`sp-hero__side sp-hero__side--${place}`}>
      {side.heading ? (
        <h2 className="sp-hero__heading">
          <Emphasis>{say(side.heading, side)}</Emphasis>
        </h2>
      ) : null}
      {side.lead ? (
        <p className="sp-hero__lead">
          <Emphasis>{side.lead}</Emphasis>
        </p>
      ) : null}
      {side.body?.map((line) => (
        <p key={line.slice(0, 24)} className="sp-hero__text">
          {line}
        </p>
      ))}
      {side.points ? (
        <ul className="sp-hero__points">
          {side.points.map((point) => (
            <li key={point.text}>
              <Cutout src={point.image} className="sp-hero__point" sizes="140px" />
              <span>{whole(point.text)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {side.action ? <ActionButton action={side.action} /> : null}
    </div>
  )
}

/** How wide the picture gets, for the image loader. */
const HERO_SIZES: Record<HeroBlock['layout'], string> = {
  world: '480px', stage: '(min-width: 1024px) 40vw, 92vw', room: '(min-width: 1024px) 52vw, 94vw', ward: '(min-width: 1024px) 56vw, 94vw',
  campus: '(min-width: 1024px) 46vw, 94vw', crowd: '(min-width: 1024px) 70vw, 170vw',
}

export function Hero({ block }: { block: HeroBlock }) {
  const sizes = HERO_SIZES[block.layout]
  return (
    <section className={`sp-hero sp-hero--${block.layout}`} aria-labelledby="sp-title">
      <header className="sp-hero__top">
        <h1 id="sp-title" className="sp-hero__title">
          <Emphasis>{say(block.headline, block)}</Emphasis>
        </h1>
      </header>
      <div className="sp-hero__mid">
        {block.sub?.map((line) => (
          <p key={line.slice(0, 24)} className="sp-hero__sub">
            {line}
          </p>
        ))}
        <ActionButton action={block.action} />
      </div>
      <HeroSide side={block.left} place="left" />
      <div className="sp-hero__art">
        {block.island ? <Cutout src={block.island} className="sp-hero__island" sizes="340px" priority /> : null}
        <Cutout src={block.image} className="sp-hero__figure" sizes={sizes} priority />
        {block.island ? <Sparks /> : null}
      </div>
      <HeroSide side={block.right} place="right" />
    </section>
  )
}

// ── welcome ───────────────────────────────────────────────────────────────

export function Welcome({ block }: { block: WelcomeBlock }) {
  const half = Math.ceil(block.faces.length / 2)
  const group = (side: 'left' | 'right') => (
    <ul className={`sp-faces sp-faces--${side}`} aria-hidden="true">
      {(side === 'left' ? block.faces.slice(0, half) : block.faces.slice(half)).map((face, i) => (
        <li key={face.photo} style={{ '--turn': `${((side === 'left' ? i : i + half) * 2.5) % 20}s` } as CSSProperties}>
          <span className="sp-face">
            <Image src={face.photo} alt="" width={180} height={180} className="sp-face__photo" />
            <Image src={face.avatar} alt="" width={180} height={180} className="sp-face__avatar" />
          </span>
        </li>
      ))}
    </ul>
  )
  return (
    <section className={`${ground('alt')} sp-welcome`} aria-labelledby="sp-welcome">
      <div className="sp-wrap">
        {group('left')}
        <div className="sp-welcome__words">
          <h2 id="sp-welcome" className="sp-h2">
            <Emphasis>{block.heading}</Emphasis>
          </h2>
          {block.body.map((line, i) => (
            <p key={line.slice(0, 24)} className={i ? 'sp-intro' : 'sp-welcome__lead'}>
              {i ? line : <Emphasis>{line}</Emphasis>}
            </p>
          ))}
          <p className="sp-welcome__note">
            <ShieldCheck aria-hidden="true" size={20} strokeWidth={1.8} />
            {block.note}
          </p>
        </div>
        {group('right')}
      </div>
    </section>
  )
}

// ── columns ───────────────────────────────────────────────────────────────

export function Columns({ block }: { block: ColumnsBlock }) {
  return (
    <section className={ground(block.ground)}>
      <div className="sp-wrap">
        <Heading over={block.over} text={block.heading} intro={block.intro} />
        <Rail as="div" className="sp-cols" count={block.items.length}>
          {block.items.map((item) => (
            <article key={item.heading} className="sp-col">
              <div className="sp-col__panel">
                <Cutout src={item.image} className="sp-col__pic" sizes="(min-width: 1024px) 22vw, 80vw" />
              </div>
              <div>
                <h3 className="sp-col__title">
                  <Emphasis>{item.heading}</Emphasis>
                </h3>
                {item.body.map((line) => (
                  <p key={line.slice(0, 24)} className="sp-tile__text">
                    {line}
                  </p>
                ))}
                {item.action ? <ActionButton action={item.action} /> : null}
              </div>
            </article>
          ))}
        </Rail>
      </div>
    </section>
  )
}

// ── tiles ─────────────────────────────────────────────────────────────────

const TILE_SIZES: Partial<Record<TilesBlock['layout'], string>> = {
  doors: '(min-width: 1024px) 30vw, 92vw',
  gallery: '(min-width: 1024px) 32vw, 92vw',
  wall: '(min-width: 1024px) 18vw, 46vw',
  rows: '(min-width: 1024px) 24vw, 92vw',
}

const TileWords = ({ tile }: { tile: Tile }) => (
  <div className="sp-tile__words">
    <h3 className="sp-tile__title">{tile.title}</h3>
    {tile.text ? <p className="sp-tile__text">{tile.text}</p> : null}
  </div>
)

function TileItem({ tile, layout }: { tile: Tile; layout: TilesBlock['layout'] }) {
  if (layout === 'worlds')
    return (
      <WorldCard title={tile.title} text={tile.text} src={pictureFor(tile.image)} focus={tile.focus} wide={tile.wide} words={tile.words} sky={tile.sky} />
    )
  if (layout === 'models')
    return (
      <div className="sp-tile">
        <Cutout src={tile.image} className="sp-tile__model" sizes="(min-width: 1024px) 28vw, 80vw" />
        <TileWords tile={tile} />
      </div>
    )
  if (layout === 'doors' && tile.href)
    return (
      <Link href={tile.href} className="sp-tile">
        <Picture src={tile.image} sizes={TILE_SIZES.doors ?? ''} focus={tile.focus} className="sp-tile__pic" />
        <h3 className="scene-btn scene-btn--dark sp-tile__door">
          {tile.title}
          <ArrowRight aria-hidden="true" size={18} strokeWidth={2} className="scene-btn__arrow" />
        </h3>
        <p className="sp-tile__text">{tile.text}</p>
      </Link>
    )
  if (layout === 'views')
    return (
      <figure className="sp-view">
        <Picture src={tile.image} sizes="(min-width: 1024px) 42vw, 48vw" focus={tile.focus} className="sp-view__pic" />
        <figcaption className="sp-view__name">{tile.title}</figcaption>
      </figure>
    )
  return (
    <div className="sp-tile">
      <Picture src={tile.image} sizes={TILE_SIZES[layout] ?? '50vw'} focus={tile.focus} className="sp-tile__pic" />
      <TileWords tile={tile} />
    </div>
  )
}

export function Tiles({ block }: { block: TilesBlock }) {
  const list = `sp-tiles sp-tiles--${block.layout} sp-tiles--${block.columns}`
  const items = block.items.map((tile) => (
    <li key={tile.title} data-wide={tile.wide ? 'true' : undefined}>
      <TileItem tile={tile} layout={block.layout} />
    </li>
  ))
  return (
    <section id={block.id} className={`${ground(block.ground)} sp-band--${block.layout}`}>
      <div className="sp-wrap">
        <Heading over={block.over} text={block.heading && say(block.heading, block)} intro={block.intro} />
        {block.subheading ? <h3 className="sp-h3">{block.subheading}</h3> : null}
        {/* On a phone every row of pictures is swiped sideways; the six views stay together in one grid. */}
        {block.layout !== 'views' ? (
          <Rail className={list} count={block.layout === 'wall' ? Math.ceil(block.items.length / 2) - 1 : block.items.length}>
            {items}
          </Rail>
        ) : (
          <ul className={list}>{items}</ul>
        )}
        {block.note ? <p className="sp-note">{block.note}</p> : null}
      </div>
    </section>
  )
}

// ── imagine ───────────────────────────────────────────────────────────────

export function Imagine({ block }: { block: ImagineBlock }) {
  return (
    <section className={`${ground(block.ground)} sp-imagine`}>
      <div className="sp-wrap">
        <Lens
          start={block.start}
          scenes={block.scenes.map((scene) => ({ text: scene.text, src: pictureFor(scene.image), focus: scene.focus }))}
          end={block.end}
        />
        <h2 className="sp-imagine__answer">
          <Emphasis>{block.answer}</Emphasis>
        </h2>
        <div className="sp-imagine__body">
          {block.body.map((line) => (
            <p key={line.slice(0, 24)}>{line}</p>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── illustrations with words ──────────────────────────────────────────────

const Clay = ({ src }: { src: string }) => <Cutout src={src} className="sp-clay" sizes="(min-width: 1024px) 230px, 40vw" />

export function Icons({ block }: { block: IconsBlock }) {
  const heading = <Heading text={say(block.heading, block)} intro={block.intro ? [block.intro] : undefined} />
  const outro = block.outro ? <p className="sp-outro">{block.outro}</p> : null
  // Phones: four stand two by two, five with their words are swiped.
  const swipe = block.items.length > 4
  const items = block.items.map((item) => (
    <li key={item.text}>
      {item.image ? <Clay src={item.image} /> : null}
      {item.title ? <h3 className="sp-clays__title">{whole(item.title)}</h3> : null}
      <p className={item.title ? 'sp-clays__text' : 'sp-clays__text sp-clays__text--lead'}>{item.text}</p>
    </li>
  ))
  return (
    <section className={ground(block.ground)}>
      <div className="sp-wrap">
        {heading}
        {swipe ? (
          <Rail className="sp-clays" count={block.items.length}>
            {items}
          </Rail>
        ) : (
          <ul className="sp-clays" data-count={block.items.length}>
            {items}
          </ul>
        )}
        {outro}
      </div>
    </section>
  )
}

// ── process ───────────────────────────────────────────────────────────────

// ── thoughts ──────────────────────────────────────────────────────────────

export function Thoughts({ block }: { block: ThoughtsBlock }) {
  return (
    <section className={`${ground(block.ground)} sp-band--thoughts`}>
      <div className="sp-wrap">
        <Heading text={block.heading} />
        <div className="sp-thoughts">
          <Cutout src={block.picture} className="sp-thoughts__person" sizes="(min-width: 1024px) 34vw, 80vw" />
          <ul>
            {block.items.map((item) => {
              const at = item.text.indexOf(item.key)
              const before = item.text.slice(0, at).trim()
              const after = item.text.slice(at + item.key.length).trim()
              return (
                <li key={item.key}>
                  <Clay src={item.image} />
                  <p>
                    {before ? <span>{before} </span> : null}
                    <strong>{whole(item.key)}</strong>
                    {after ? <span> {after}</span> : null}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
        {block.outro ? <p className="sp-outro">{block.outro}</p> : null}
      </div>
    </section>
  )
}

export function Process({ block }: { block: ProcessBlock }) {
  const trail = block.layout === 'trail'
  const steps = block.items.map((item, i) => (
    <li key={item.title}>
      <Clay src={item.image} />
      {trail ? (
        <span className="sp-trail__num" aria-hidden="true">
          {i + 1}
        </span>
      ) : null}
      <h3 className="sp-clays__title">
        {trail ? null : (
          <span className="sp-step__num" aria-hidden="true">
            {i + 1}
          </span>
        )}
        {item.title}
      </h3>
      <p className="sp-clays__text">{item.text}</p>
    </li>
  ))
  return (
    <section className={`${ground(block.ground)}${trail ? ' sp-band--trail' : ''}`}>
      <div className="sp-wrap">
        <Heading text={say(block.heading, block)} intro={block.intro ? [block.intro] : undefined} />
        {trail ? (
          <Trail>{steps}</Trail>
        ) : (
          <ol className="sp-clays" data-count={block.items.length}>
            {steps}
          </ol>
        )}
        {block.action ? <ActionButton action={block.action} /> : null}
      </div>
    </section>
  )
}

// ── steps ─────────────────────────────────────────────────────────────────

export function Steps({ block }: { block: StepsBlock }) {
  return (
    <section className={`${ground('alt')} sp-steps-band`} aria-labelledby="sp-steps">
      <div className="sp-wrap">
        <h2 id="sp-steps" className="sp-h2 sp-steps__heading">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <Rail as="ol" className="sp-steps" count={block.steps.length}>
          {block.steps.map((step, i) => {
            const file = pictureFor(step.image)
            return (
              <li key={step.label} className="sp-step">
                <div className="sp-step__pic">
                  {file ? (
                    <>
                      <Skeleton />
                      <Image src={file} alt="" fill sizes="(min-width: 900px) 18vw, 80vw" className="sp-step__img" />
                    </>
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
        </Rail>
        <div className="sp-steps__foot">
          {block.action ? <ActionButton action={block.action} /> : null}
          {block.note ? <p className="sp-steps__note">{block.note}</p> : null}
          {block.video && !block.video.youtubeId ? <Todo lines={[block.video.todo]} /> : null}
        </div>
        {block.video?.youtubeId ? (
          <div className="sp-picture sp-video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${block.video.youtubeId}?rel=0`}
              title={block.video.title}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}

// ── checklist ─────────────────────────────────────────────────────────────

export function Checklist({ block }: { block: ChecklistBlock }) {
  const people = (block.people ?? []).map(pictureFor).filter((src): src is string => Boolean(src))
  return (
    <section className={ground()} aria-labelledby="sp-check">
      <div className="sp-wrap">
        <GatherChecklist
          items={block.items}
          people={people}
          heading={
            <h2 id="sp-check" className="sp-h2">
              <Emphasis>{block.heading}</Emphasis>
            </h2>
          }
          outro={
            <div className="sp-check__outro">
              <div>
                <p className="sp-check__yes">
                  <Emphasis>{block.outro}</Emphasis>
                </p>
                {block.outroBody ? (
                  <p className="sp-check__body">{block.outroBody}</p>
                ) : null}
              </div>
              {block.action ? <ActionButton action={block.action} /> : null}
            </div>
          }
        />
      </div>
    </section>
  )
}

// ── stats ─────────────────────────────────────────────────────────────────

const Source = ({ label, href }: { label: string; href?: string }) => (
  <p className="sp-stat__source">
    {href ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    ) : (
      label
    )}
  </p>
)

/** Phones: boxes are swiped, plain figures stand in two columns. */
const StatsList = ({ boxes, count, children }: { boxes: boolean; count: number; children: ReactNode }) =>
  boxes ? (
    <Rail className="sp-stats sp-stats--boxes" count={count}>
      {children}
    </Rail>
  ) : (
    <ul className="sp-stats" data-count={count}>
      {children}
    </ul>
  )

export function Stats({ block }: { block: StatsBlock }) {
  return (
    <section className={`${ground('cocoa')} sp-band--low`}>
      <div className="sp-wrap">
        <Heading text={block.heading} intro={block.intro ? [block.intro] : undefined} />
        <StatsList boxes={Boolean(block.note)} count={block.items.length}>
          {block.items.map((item) => (
            <li key={item.value + item.text}>
              <p className="sp-stat__value">
                <CountUp value={item.value} />
              </p>
              {item.title ? <p className="sp-stat__title">{item.title}</p> : null}
              <p className="sp-stat__text">{item.text}</p>
              <Source label={item.source} href={item.href} />
            </li>
          ))}
        </StatsList>
        {block.note ? (
          <div className="sp-stats__note">
            <p className="sp-stat__note">
              <Emphasis>{block.note.text}</Emphasis>
            </p>
            <div className="sp-stats__sources">
              {block.note.sources.map((source) => (
                <Source key={source.label} label={source.label} href={source.href} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

// ── still to come ─────────────────────────────────────────────────────────

export function Missing({ block }: { block: MissingBlock }) {
  return (
    <section className={`${ground()} sp-missing`}>
      <div className="sp-wrap">
        <Todo lines={block.todo} />
      </div>
    </section>
  )
}

// ── questions, notice, invitation ─────────────────────────────────────────

export function Faq({ block }: { block: FaqBlock }) {
  return (
    <section className={ground()}>
      <div className="sp-wrap sp-faq">
        <h2 className="sp-h2">
          <Emphasis>{block.heading}</Emphasis>
        </h2>
        <div>
          {block.items.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0}>
              <summary>
                <span>{item.q}</span>
                <i aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Notice({ block }: { block: NoticeBlock }) {
  return (
    <section className="sp-notice">
      <div className="sp-wrap">
        <h2>{block.heading}</h2>
        <p>{block.text}</p>
      </div>
    </section>
  )
}

export function Invite({ block }: { block: InviteBlock }) {
  return (
    <section className="sp-invite">
      <div className="sp-wrap">
        <div>
          <h2 className="sp-h2">
            <Emphasis>{block.heading}</Emphasis>
          </h2>
          <p className="sp-intro">{block.body}</p>
        </div>
        <ActionButton action={block.action} />
      </div>
    </section>
  )
}

// ── related ───────────────────────────────────────────────────────────────

export function Related({ block }: { block: RelatedBlock }) {
  return (
    <nav className={`${ground()} sp-related`} aria-label="Related pages">
      <div className="sp-wrap sp-related__grid">
        {block.groups.map((group) => (
          <div key={group.heading}>
            <h2 className="sp-over">
              <Emphasis>{group.heading}</Emphasis>
            </h2>
            <ul className="sp-related__list">
              {group.links.map((key) => (
                <li key={key}>
                  <Link href={SUBPAGE_HREFS[key]} className="sp-related__link">
                    <span>
                      <Emphasis>{SUBPAGE_LABELS[key]}</Emphasis>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="sp-related__arrow" strokeWidth={1.5} />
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
