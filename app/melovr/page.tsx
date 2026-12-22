import type { Metadata } from 'next'

import { SubpageShell } from '@/components/subpage/SubpageShell'
import { SUBPAGES } from '@/lib/content/subpages'
import { subpageMeta } from '@/lib/subpageMeta'

const page = SUBPAGES.melovr

export const metadata: Metadata = subpageMeta(page)

/** Copy: lib/content/subpages.ts → SUBPAGES.melovr. */
export default function Page() {
  return <SubpageShell page={page} />
}
