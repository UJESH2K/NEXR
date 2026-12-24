import { model, photo, type TilesBlock } from '../subpages'

/** docs/SCRIPT-melovr.txt. The same six places, shown in two ways. */
const HEADING = 'What Environments Can MeloVR Simulate?'
const PLACES = [
  { title: 'Public Speaking', file: 'speaking' },
  { title: 'Flying', file: 'flying' },
  { title: 'Heights', file: 'heights' },
  { title: 'Driving', file: 'driving' },
  { title: 'Crowded Spaces', file: 'crowded' },
  { title: 'Social Interactions', file: 'social' },
]

/** MeloVR page: all six at once, each as you would see it yourself. */
export const ENVIRONMENTS: TilesBlock = {
  kind: 'tiles',
  id: 'environments',
  heading: HEADING,
  layout: 'views',
  columns: 3,
  items: PLACES.map(({ title, file }) => ({ title, image: photo(`pov-${file}`) })),
}

/** Colleges page: each place as a small model. */
export const ENVIRONMENT_MODELS: TilesBlock = {
  kind: 'tiles',
  heading: HEADING,
  layout: 'models',
  columns: 3,
  items: PLACES.map(({ title, file }) => ({ title, image: model(file) })),
}
