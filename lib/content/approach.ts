/** Doc tab: "Our approach page". */
export const APPROACH = {
  eyebrow: 'Subpage 5',
  kicker: 'Subheading 1',
  title: 'Heading 1',
  lede: 'Text 1',

  // Kept from the previous page, with "them" replaced by "you" as the tab asks.
  contrast: {
    less: 'Text 2',
    more: 'Text 3',
  },

  ways: {
    heading: 'Heading 2',
    items: [
      {
        id: 'vr',
        label: 'Heading 3',
        body: 'Text 4',
        image: '/models/imgs/art/vr-left.webp',
        cta: { label: 'Explore', href: '/explore/vr-wellness' },
      },
      {
        id: 'meloworld',
        label: 'Heading 4',
        body: 'Text 5',
        image: '/models/imgs/art/meloworld-left.webp',
        cta: { label: 'Explore', href: '/explore/meloworld' },
      },
      {
        id: 'guidance',
        label: 'Heading 5',
        body: 'Text 6',
        image: '/models/imgs/art/clinical.webp',
        cta: { label: 'Explore', href: '/trust' },
      },
    ],
  },

  // Kept as it is: the Belief card closing the page.
  belief: {
    title: 'Heading 6',
    body: 'Text 7',
    image: '/models/imgs/art/gap-left.webp',
    cta: { label: 'Explore', href: '/explore/belief' },
  },
}
