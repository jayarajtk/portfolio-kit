import type { GroupSample } from './types';

export const otherSample: GroupSample = {
  schemaVersion: 1,
  profile: {
    name: 'Riley Morgan',
    headline: 'Writer, organiser and lifelong learner',
    location: 'Anywhere',
    email: 'riley.morgan@example.com',
    phone: '',
    links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/' }],
  },
  sections: [
    {
      id: 'oth-about',
      type: 'text',
      title: 'About',
      visible: true,
      body: 'Replace this with a few sentences about who you are, what you do and what you care about.\n\nEvery section can be renamed, reordered, hidden or removed.',
    },
    {
      id: 'oth-experience',
      type: 'timeline',
      title: 'Experience',
      visible: true,
      items: [
        {
          title: 'Your current role',
          subtitle: 'Organisation',
          period: '2022 – Present',
          details: ['Something you achieved', 'Something you are proud of'],
        },
        {
          title: 'A previous role',
          subtitle: 'Organisation',
          period: '2019 – 2022',
          details: ['What you learned there'],
        },
      ],
    },
    {
      id: 'oth-projects',
      type: 'cards',
      title: 'Projects',
      visible: true,
      items: [
        {
          title: 'A project you made',
          subtitle: '2024',
          description: 'What it was, who it helped and what came of it.',
          url: '',
        },
      ],
    },
    {
      id: 'oth-skills',
      type: 'tags',
      title: 'Skills',
      visible: true,
      items: ['Communication', 'Planning', 'Problem solving', 'Teamwork'],
    },
    {
      id: 'oth-contact',
      type: 'contact',
      title: 'Contact',
      visible: true,
      body: 'The best way to reach me is by email.',
    },
  ],
};
