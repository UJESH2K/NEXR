import type { SubpageContent, SubpageKey } from '../subpages'
import { ABOUT } from './about'
import { CLINICS } from './clinics'
import { COLLEGES } from './colleges'
import { CORPORATES } from './corporates'
import { MELOVR } from './melovr'
import { MELOWORLD } from './meloworld'

export const SUBPAGES: Record<SubpageKey, SubpageContent> = {
  meloworld: MELOWORLD,
  melovr: MELOVR,
  corporates: CORPORATES,
  colleges: COLLEGES,
  clinics: CLINICS,
  about: ABOUT,
}
