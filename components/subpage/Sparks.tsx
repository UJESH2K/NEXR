import type { CSSProperties } from 'react'

const SPARKS = 9

/** Points of light drifting from the phone to the island (the MeloWorld hero). Placed by `.sp-sparks`. */
export function Sparks() {
  return (
    <span className="sp-sparks" aria-hidden="true">
      {Array.from({ length: SPARKS }, (_, i) => (
        <i
          key={i}
          style={
            {
              right: `${(i * 37) % 9}%`,
              bottom: `${(i * 23) % 26}%`,
              '--dx': `${-(90 + ((i * 53) % 110))}%`,
              '--dy': `${-(10 + ((i * 71) % 130))}%`,
              '--size': `${3 + (i % 3)}px`,
              animationDelay: `${(i * 0.41).toFixed(2)}s`,
              animationDuration: `${3.8 + (i % 5) * 0.5}s`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  )
}
