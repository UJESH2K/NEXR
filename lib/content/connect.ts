/**
 * The one contact form, used on the home scene and at the foot of every page
 * (components/site/ConnectForm.tsx). Fields from the MeloVR, MeloWorld and
 * Landing scripts; "Are you a" and its choices from NEXR's comments of
 * 23 Dec 2026. Every field is required.
 */
export const CONNECT = {
  heading: 'Let\u2019s Connect',
  /** On the inner pages, under the heading. The home says the same words one section earlier. */
  intro:
    'Whether you\u2019re a mental health professional, organisation or educational institution looking to explore an innovative approach to mental health support and drive meaningful progress, let\u2019s connect.',
  details: 'Contact details:',
  fields: [
    { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
    {
      name: 'role',
      label: 'Are you a',
      type: 'select',
      autoComplete: 'off',
      options: ['Corporate', 'Educational Institution', 'Therapist', 'Others'],
    },
    { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' },
    { name: 'phone', label: 'Phone Number', type: 'tel', autoComplete: 'tel' },
  ] as { name: string; label: string; type: string; autoComplete: string; options?: string[] }[],
  submit: 'Submit',
}
