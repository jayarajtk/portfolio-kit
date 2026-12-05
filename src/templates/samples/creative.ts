import type { GroupSample } from './types';

export const creativeSample: GroupSample = {
  schemaVersion: 1,
  profile: {
    name: 'Mina Park',
    headline: 'Brand & product designer',
    location: 'Seoul · Remote',
    email: 'hello@minapark.example',
    phone: '',
    links: [
      { label: 'Dribbble', url: 'https://dribbble.com/' },
      { label: 'Instagram', url: 'https://www.instagram.com/' },
    ],
  },
  sections: [
    {
      id: 'cr-about',
      type: 'text',
      title: 'About',
      visible: true,
      body: 'I make brands feel alive: identities, illustration systems and the product screens that carry them.',
    },
    {
      id: 'cr-work',
      type: 'cards',
      title: 'Selected Work',
      visible: true,
      items: [
        {
          title: 'Oddly Oat',
          subtitle: 'Brand identity',
          description: 'A playful identity and packaging system for an oat milk start-up.',
          url: '',
        },
        {
          title: 'Wayfinder',
          subtitle: 'Product design',
          description: 'Trip planning app redesign that lifted weekly retention by 18%.',
          url: '',
        },
      ],
    },
    { id: 'cr-gallery', type: 'gallery', title: 'Gallery', visible: true, items: [] },
    {
      id: 'cr-clients',
      type: 'tags',
      title: 'Clients',
      visible: true,
      items: ['Oddly Oat', 'Wayfinder', 'Studio Nine', 'Lumen Books'],
    },
    {
      id: 'cr-contact',
      type: 'contact',
      title: 'Contact',
      visible: true,
      body: 'Booking projects for next quarter. Tell me about yours.',
    },
  ],
};
