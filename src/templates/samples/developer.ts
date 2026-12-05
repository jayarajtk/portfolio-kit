import type { GroupSample } from './types';

export const developerSample: GroupSample = {
  schemaVersion: 1,
  profile: {
    name: 'Alex Rivera',
    headline: 'Full-stack engineer building fast, accessible web apps',
    location: 'Lisbon, Portugal',
    email: 'alex.rivera@example.com',
    phone: '',
    links: [
      { label: 'GitHub', url: 'https://github.com/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
    ],
  },
  sections: [
    {
      id: 'dev-about',
      type: 'text',
      title: 'About',
      visible: true,
      body: 'I design and build web products end to end, from database schema to the last pixel.\n\nLately I have been focused on performance, developer tooling and making interfaces that work for everyone.',
    },
    {
      id: 'dev-experience',
      type: 'timeline',
      title: 'Experience',
      visible: true,
      items: [
        {
          title: 'Senior Software Engineer',
          subtitle: 'Northwind Labs',
          period: '2022 – Present',
          details: [
            'Led the rebuild of the customer dashboard, cutting load time by 60%',
            'Mentored four engineers and introduced a code review guide',
          ],
        },
        {
          title: 'Software Engineer',
          subtitle: 'Brightside Apps',
          period: '2019 – 2022',
          details: ['Built the payments service and its public API'],
        },
      ],
    },
    {
      id: 'dev-projects',
      type: 'cards',
      title: 'Projects',
      visible: true,
      items: [
        {
          title: 'Trailhead',
          subtitle: 'Open source',
          description: 'A tiny, typed state machine library with 2k GitHub stars.',
          url: 'https://github.com/',
        },
        {
          title: 'Pulse',
          subtitle: 'Side project',
          description: 'Real-time uptime monitoring with a status page generator.',
          url: '',
        },
      ],
    },
    {
      id: 'dev-skills',
      type: 'tags',
      title: 'Skills',
      visible: true,
      items: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'Testing'],
    },
    {
      id: 'dev-contact',
      type: 'contact',
      title: 'Contact',
      visible: true,
      body: 'Open to senior and staff roles. The fastest way to reach me is email.',
    },
  ],
};
