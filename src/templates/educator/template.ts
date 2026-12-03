import type { Theme } from '../../content/schema';
import type { TemplateDefinition } from '../types';

const defaultTheme: Theme = { accent: '#b45309', mode: 'light' };

export const educator: TemplateDefinition = {
  id: 'educator',
  label: 'Educator / Academic',
  description: 'Light and editorial, with a slowly turning globe of points.',
  defaultTheme,
  layout: {
    fontClass: 'font-serif',
    headingClass: 'font-serif',
    cardClass: 'border-l-4 border-[var(--accent)] bg-[var(--surface)] rounded-r-lg',
    heroAlign: 'left',
  },
  loadScene: () => import('./Scene'),
  starterContent: {
    schemaVersion: 1,
    template: 'educator',
    theme: defaultTheme,
    profile: {
      name: 'Dr. Priya Nair',
      headline: 'Lecturer in Hospital Administration & Human Resource Management',
      location: 'Kochi, India',
      email: 'priya.nair@example.com',
      phone: '',
      links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }],
    },
    sections: [
      {
        id: 'edu-about',
        type: 'text',
        title: 'About',
        visible: true,
        body: 'I help students turn classroom knowledge into workplace readiness through case-based teaching, internships and close mentoring.',
      },
      {
        id: 'edu-teaching',
        type: 'timeline',
        title: 'Teaching',
        visible: true,
        items: [
          {
            title: 'Lecturer',
            subtitle: 'Riverside Institute of Health Management',
            period: '2021 – Present',
            details: [
              'Teach hospital operations, HR management and healthcare quality',
              'Coordinate internships and placement drives with partner hospitals',
            ],
          },
          {
            title: 'Teaching Assistant',
            subtitle: 'State University',
            period: '2018 – 2021',
            details: ['Ran tutorials for organisational behaviour and labour law'],
          },
        ],
      },
      {
        id: 'edu-education',
        type: 'timeline',
        title: 'Education',
        visible: true,
        items: [
          {
            title: 'PhD, Health Systems Management',
            subtitle: 'State University',
            period: '2021',
            details: [],
          },
          {
            title: 'MBA, Hospital Administration',
            subtitle: 'City College',
            period: '2016',
            details: ['First class with distinction'],
          },
        ],
      },
      {
        id: 'edu-publications',
        type: 'cards',
        title: 'Publications',
        visible: true,
        items: [
          {
            title: 'Nurse retention in mid-sized hospitals',
            subtitle: 'Journal of Health Management, 2023',
            description: 'A two-year study of what keeps experienced nurses in their roles.',
            url: '',
          },
        ],
      },
      {
        id: 'edu-skills',
        type: 'tags',
        title: 'Areas of expertise',
        visible: true,
        items: ['Curriculum design', 'Hospital operations', 'HR management', 'Mentoring'],
      },
      {
        id: 'edu-contact',
        type: 'contact',
        title: 'Contact',
        visible: true,
        body: 'Happy to talk about guest lectures, collaborations and student placements.',
      },
    ],
  },
};
