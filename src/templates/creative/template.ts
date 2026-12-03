import type { Theme } from '../../content/schema';
import type { TemplateDefinition } from '../types';

const defaultTheme: Theme = { accent: '#f472b6', mode: 'dark' };

export const creative: TemplateDefinition = {
  id: 'creative',
  label: 'Creative / Designer',
  description: 'Bold and image-first, with a glossy morphing blob.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-black uppercase tracking-tight',
    cardClass: 'rounded-3xl bg-[var(--surface)]',
    heroAlign: 'center',
  },
  loadScene: () => import('./Scene'),
  starterContent: {
    schemaVersion: 1,
    template: 'creative',
    theme: defaultTheme,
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
  },
};
