import type { Theme } from '../../content/schema';
import type { TemplateDefinition } from '../types';

const defaultTheme: Theme = { accent: '#0d9488', mode: 'light' };

export const healthcare: TemplateDefinition = {
  id: 'healthcare',
  label: 'Healthcare',
  description: 'Clean and calm, with a rotating DNA double helix.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-semibold',
    cardClass: 'rounded-2xl bg-[var(--surface)] shadow-sm',
    heroAlign: 'center',
  },
  loadScene: () => import('./Scene'),
  starterContent: {
    schemaVersion: 1,
    template: 'healthcare',
    theme: defaultTheme,
    profile: {
      name: 'Sam Okafor',
      headline: 'Registered Nurse · Critical Care',
      location: 'Manchester, UK',
      email: 'sam.okafor@example.com',
      phone: '',
      links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }],
    },
    sections: [
      {
        id: 'hc-about',
        type: 'text',
        title: 'About',
        visible: true,
        body: 'Critical care nurse with eight years of experience in high-acuity units. I care about calm communication, safe handovers and teaching new staff.',
      },
      {
        id: 'hc-experience',
        type: 'timeline',
        title: 'Clinical Experience',
        visible: true,
        items: [
          {
            title: 'Senior Staff Nurse, ICU',
            subtitle: 'Northfield General Hospital',
            period: '2020 – Present',
            details: [
              'Care for ventilated and post-surgical patients in a 20-bed unit',
              'Preceptor for newly qualified nurses',
            ],
          },
          {
            title: 'Staff Nurse, Emergency Department',
            subtitle: 'Westbrook Hospital',
            period: '2016 – 2020',
            details: ['Triage and resuscitation in a busy urban ED'],
          },
        ],
      },
      {
        id: 'hc-education',
        type: 'timeline',
        title: 'Education & Certifications',
        visible: true,
        items: [
          {
            title: 'BSc Nursing',
            subtitle: 'University of the North',
            period: '2016',
            details: [],
          },
          {
            title: 'Advanced Life Support',
            subtitle: 'Resuscitation Council',
            period: '2023',
            details: [],
          },
        ],
      },
      {
        id: 'hc-specialties',
        type: 'tags',
        title: 'Specialties',
        visible: true,
        items: ['Critical care', 'Ventilator management', 'Patient education', 'Triage'],
      },
      {
        id: 'hc-contact',
        type: 'contact',
        title: 'Contact',
        visible: true,
        body: 'For professional enquiries, please get in touch by email.',
      },
    ],
  },
};
