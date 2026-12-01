/**
 * Company and legal details shown in the footer on every page (and in the
 * footer sheet at the end of the home scene).
 *
 * Anything left as an empty string is simply not rendered, so a link can be
 * filled in here the day it exists without touching a component.
 */
export const COMPANY = {
  legalName: 'NEXR Technology Private Limited',
  cin: 'U86909KA2025PTC204652',
  gstin: '29AAKCN5972B1Z6',

  registeredOffice:
    'No. 1998, 2nd Block, 22nd Ward, Arvinda Nagar, Hosapete, Vijayanagara, Karnataka 583201',
  office:
    'No. 57, 2nd Block, BTM Layout 4th Stage, near RTO Circle, Arekere, Bengaluru, Karnataka 560076',

  /** One inbox for general, support, demo/sales and careers. */
  email: 'info@meloworld.in',
  phone: '+91 95382 46925',
  phoneHref: 'tel:+919538246925',

  grievanceOfficer: {
    name: 'Vinay',
    designation: 'COO',
    email: 'vinay.nexr@gmail.com',
    phone: '+91 95134 78198',
    phoneHref: 'tel:+919513478198',
  },

  /** Recognitions actually held. */
  recognitions: ['DPIIT Recognised Startup'],

  /** Fill in the URLs when the accounts are shared. Empty = hidden. */
  social: {
    linkedin: '',
    instagram: '',
    youtube: '',
    x: '',
  },

  /** Legal pages — not written yet. Add the route once a page exists. Empty = hidden. */
  policies: [
    { label: 'Privacy Policy', href: '' },
    { label: 'Terms of Use', href: '' },
    { label: 'Cookie Policy', href: '' },
  ],

  disclaimer: {
    lines: [
      'Our platform is not an emergency service, crisis helpline or substitute for immediate professional intervention.',
      'If you are experiencing suicidal thoughts, thoughts of self-harm, thoughts of harming others or any other mental-health emergency, please seek immediate assistance from a qualified mental-health professional or emergency service.',
    ],
    intro: 'In India, you may contact:',
    helplines: [
      { name: 'Tele-MANAS', number: '14416', href: 'tel:14416', note: 'Government of India’s national tele-mental-health support service' },
      { name: 'Emergency Services', number: '112', href: 'tel:112', note: 'National emergency response number' },
    ],
  },
}

export const copyrightLine = (year = new Date().getFullYear()) =>
  `© ${year} ${COMPANY.legalName}. All rights reserved.`
