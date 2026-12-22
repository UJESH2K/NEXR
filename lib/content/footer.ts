import { ROUTES } from '../routes'
import { COMPANY } from './company'

/**
 * The one footer, used on every page including the end of the home scene.
 *
 * Words: docs/SCRIPT-home-v2.txt ("Footer"), docs/SCRIPT-meloworld.txt
 * ("Footer": privacy, age eligibility, wellbeing disclaimer) and the company
 * and crisis wording NEXR supplied in chat (22 Dec 2026). Safety wording is
 * verbatim and must not be shortened.
 */
export const FOOTER = {
  tagline: 'Support that meets you where you are.',
  quickLinks: {
    heading: 'Quick Links',
    links: [
      { label: 'About Us', href: ROUTES.about },
      { label: 'MeloVR', href: ROUTES.melovr },
      { label: 'MeloWorld', href: ROUTES.meloworld },
    ],
  },
  contact: { heading: 'Contact Details' },
  // Empty href = not supplied yet; shown as a // template line.
  connect: {
    heading: 'Connect With Us',
    links: [
      { label: 'LinkedIn', href: COMPANY.social.linkedin },
      { label: 'Instagram', href: COMPANY.social.instagram },
      { label: 'YouTube', href: COMPANY.social.youtube },
      { label: 'X', href: COMPANY.social.x },
    ],
  },
  legal: {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy', href: COMPANY.legal.privacy },
      { label: 'Terms of Use', href: COMPANY.legal.terms },
      { label: 'Cookie Policy', href: COMPANY.legal.cookies },
    ],
  },
  company: {
    registered: 'Registered Office',
    office: 'Office Address',
    grievance: 'Grievance Officer',
  },
  care: {
    heading: 'Wellbeing Disclaimer',
    lines: [
      'Our platform is not an emergency service, crisis helpline or substitute for immediate professional intervention.',
      'If you are experiencing suicidal thoughts, thoughts of self-harm, thoughts of harming others or any other mental-health emergency, please seek immediate assistance from a qualified mental-health professional or emergency service.',
      'MeloWorld is not a substitute for professional medical care, mental health treatment or emergency/crisis management. Please seek immediate professional assistance in an emergency.',
    ],
    intro: 'In India, you may contact:',
    helplines: [
      {
        name: 'Tele-MANAS',
        number: '14416',
        note: 'Government of India\u2019s national tele-mental-health support service.',
      },
      { name: 'Emergency Services', number: '112', note: 'National emergency response number.' },
    ],
  },
  notes: [
    {
      heading: 'Privacy',
      text: 'Your privacy matters to us. We are committed to protecting your personal information.',
      policy: { before: 'Read our ', label: 'Privacy Policy', after: '.', href: COMPANY.legal.privacy },
    },
    { heading: 'Age Eligibility', text: 'MeloWorld is intended for individuals aged 18 and above.' },
  ],
  copyright: `\u00a9 ${new Date().getFullYear()} ${COMPANY.legalName}. All rights reserved.`,
}
