/**
 * Company details, supplied by NEXR (chat, 22 Dec 2026). The footer on every
 * page is built from this file and lib/content/footer.ts, nowhere else.
 *
 * An empty string means "not provided yet": the footer then shows a
 * `// template` line in its place.
 */
export const COMPANY = {
  legalName: 'NEXR Technology Private Limited',
  cin: 'U86909KA2025PTC204652',
  gstin: '29AAKCN5972B1Z6',
  registeredOffice:
    'No. 1998, 2nd Block, 22nd Ward, Arvinda Nagar, Hosapete, Vijayanagara, Karnataka, 583201',
  office:
    'No. 57, 2nd Block, BTM Layout 4th Stage, near RTO Circle, Arekere, Bengaluru, Karnataka, 560076',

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

  /** Only what is actually held. */
  recognition: 'DPIIT recognised',

  social: { linkedin: '', instagram: '', youtube: '', x: '' },
  legal: { privacy: '', terms: '', cookies: '' },
}
