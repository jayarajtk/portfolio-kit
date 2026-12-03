import type { Theme } from '../../content/schema';
import type { TemplateDefinition } from '../types';

const defaultTheme: Theme = { accent: '#1d4ed8', mode: 'light' };

export const business: TemplateDefinition = {
  id: 'business',
  label: 'Business / Consultant',
  description: 'Structured and confident, with a rising 3D bar chart.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-bold',
    cardClass: 'rounded-md border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./Scene'),
  starterContent: {
    schemaVersion: 1,
    template: 'business',
    theme: defaultTheme,
    profile: {
      name: 'Jordan Hale',
      headline: 'Operations consultant for growing service businesses',
      location: 'Toronto, Canada',
      email: 'jordan.hale@example.com',
      phone: '',
      links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }],
    },
    sections: [
      {
        id: 'biz-about',
        type: 'text',
        title: 'About',
        visible: true,
        body: 'I help companies between 20 and 200 people fix the processes that slow them down, so teams can spend their time on customers.',
      },
      {
        id: 'biz-experience',
        type: 'timeline',
        title: 'Experience',
        visible: true,
        items: [
          {
            title: 'Independent Consultant',
            subtitle: 'Hale Advisory',
            period: '2021 – Present',
            details: ['Process redesign, KPI dashboards and change management for 15+ clients'],
          },
          {
            title: 'Operations Manager',
            subtitle: 'Crestline Logistics',
            period: '2015 – 2021',
            details: ['Ran a 40-person operations team across three sites'],
          },
        ],
      },
      {
        id: 'biz-cases',
        type: 'cards',
        title: 'Case Studies',
        visible: true,
        items: [
          {
            title: 'Cutting onboarding time in half',
            subtitle: 'Regional accounting firm',
            description: 'Mapped and simplified client onboarding from 14 days to 6.',
            url: '',
          },
          {
            title: 'A single source of truth',
            subtitle: 'Home services company',
            description: 'Replaced five spreadsheets with one dashboard leadership actually uses.',
            url: '',
          },
        ],
      },
      {
        id: 'biz-expertise',
        type: 'tags',
        title: 'Expertise',
        visible: true,
        items: ['Process design', 'KPIs', 'Change management', 'Lean', 'Team leadership'],
      },
      {
        id: 'biz-contact',
        type: 'contact',
        title: 'Contact',
        visible: true,
        body: 'Book a free 30-minute call to talk through your biggest bottleneck.',
      },
    ],
  },
};
