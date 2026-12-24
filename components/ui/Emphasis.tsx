import { Fragment } from 'react'
import { KEY_PHRASES } from '@/lib/content/emphasis'

const NAMES = { NEXR: 'nexr', MeloWorld: 'meloworld', MeloVR: 'melovr' } as const
const NAME_PATTERN = /\b(NEXR|MeloWorld|MeloVR)\b/

const isName = (part: string): part is keyof typeof NAMES => part in NAMES

/** "real-life" never breaks at its hyphen. */
export const whole = (text: string) =>
  text.split(/(\b\w+(?:-\w+)+\b)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )

/** VR therapy, however the script writes it. Always lifted. */
const VR_PATTERN = /(Virtual Reality \(VR\) therapy|Virtual Reality Therapy \(VRT\)|virtual reality therapy|VR [Tt]herapy|\bVR\b)/

const withVr = (text: string) =>
  text.split(VR_PATTERN).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="vr">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{whole(part)}</Fragment>
    ),
  )

function withNames(text: string) {
  return text.split(NAME_PATTERN).map((part, i) =>
    isName(part) ? (
      <strong key={i} className={`brand brand--${NAMES[part]}`}>
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{withVr(part)}</Fragment>
    ),
  )
}

/**
 * Script text with the important words lifted, so a glance finds them first:
 * our names in orange, VR therapy in rust brown, and one key phrase per text
 * (lib/content/emphasis.ts).
 * Pass `phrase` when a word matters in one place only and not in the list.
 * For headlines and paragraphs, not for buttons, navigation or legal text.
 * The words never change. Looks: `.brand`, `.vr` and `.key` in the stylesheets.
 */
export function Emphasis({ children: text, phrase: own }: { children: string; phrase?: string }) {
  const phrase = own ?? KEY_PHRASES.find((candidate) => text.includes(candidate))
  if (!phrase) return withNames(text)
  const at = text.indexOf(phrase)
  return (
    <>
      {withNames(text.slice(0, at))}
      <strong className="key">{withVr(phrase)}</strong>
      {withNames(text.slice(at + phrase.length))}
    </>
  )
}
