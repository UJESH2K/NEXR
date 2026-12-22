import { Fragment } from 'react'
import { KEY_PHRASES } from '@/lib/content/emphasis'

const NAMES = { NEXR: 'nexr', MeloWorld: 'meloworld', MeloVR: 'melovr' } as const
const NAME_PATTERN = /\b(NEXR|MeloWorld|MeloVR)\b/

const isName = (part: string): part is keyof typeof NAMES => part in NAMES

function withNames(text: string) {
  return text.split(NAME_PATTERN).map((part, i) =>
    isName(part) ? (
      <strong key={i} className={`brand brand--${NAMES[part]}`}>
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/**
 * Script text with the important words lifted, so a glance finds them first:
 * our names in orange, and one key phrase per text (lib/content/emphasis.ts).
 * Only for the left column of the home scene. The words never change.
 * Looks: `.brand` and `.key` in app/home-scene.css.
 */
export function Emphasis({ children: text }: { children: string }) {
  const phrase = KEY_PHRASES.find((candidate) => text.includes(candidate))
  if (!phrase) return withNames(text)
  const at = text.indexOf(phrase)
  return (
    <>
      {withNames(text.slice(0, at))}
      <strong className="key">{phrase}</strong>
      {withNames(text.slice(at + phrase.length))}
    </>
  )
}
