'use client'

import Image from 'next/image'
import { useState } from 'react'

/**
 * "Create. Connect. Confide. Care." Each word lifts when touched. Touch all
 * four and the mascot, who is otherwise kept to her one job as guide, rises
 * from behind the footer to wave. A small thing to find; nothing depends on it.
 */
export function ClosingLine({ line, guest }: { line: string; guest?: string }) {
  const words = line.split(' ')
  const [found, setFound] = useState<number[]>([])
  const touch = (i: number) => setFound((all) => (all.includes(i) ? all : [...all, i]))
  const all = found.length === words.length

  return (
    <div className="sp-wrap sp-closing__inner" data-all={all ? 'true' : undefined}>
      <p className="sr-only">{line}</p>
      <p className="sp-closing__line" aria-hidden="true">
        {words.map((word, i) => (
          <span
            key={word}
            className="sp-closing__word"
            data-found={found.includes(i) ? 'true' : undefined}
            onPointerEnter={() => touch(i)}
            onClick={() => touch(i)}
          >
            {word}{' '}
          </span>
        ))}
      </p>
      {guest ? (
        <span className="sp-closing__guest" aria-hidden="true">
          <Image src={guest} alt="" fill sizes="300px" className="sp-figure__img" />
        </span>
      ) : null}
    </div>
  )
}
