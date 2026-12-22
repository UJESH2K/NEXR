import Link from 'next/link'
import { ROUTES } from '@/lib/routes'

/** The script has no words for this page, so it carries only names and links. */
export default function NotFound() {
  return (
    <div className="pointer-events-auto flex min-h-svh flex-col items-start justify-center gap-8 bg-[#f4e8d5] px-6 text-[#24150c] sm:px-16 lg:px-32">
      <h1 className="font-display text-[clamp(5rem,16vw,11rem)] font-semibold leading-none">404</h1>
      <p className="font-mono text-[14px] text-[#5f3d26]">{'// 404 message'}</p>
      <div className="flex flex-wrap gap-3">
        <Link href={ROUTES.home} className="scene-btn">NEXR</Link>
        <Link href={ROUTES.meloworld} className="scene-btn scene-btn--dark">MeloWorld</Link>
      </div>
    </div>
  )
}
