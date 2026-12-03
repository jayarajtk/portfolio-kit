import type { Content } from './schema';

/** A document that exercises every section type. Used by tests only. */
export function fullContentFixture(): Content {
  return {
    schemaVersion: 1,
    template: 'developer',
    theme: { accent: '#6366f1', mode: 'dark' },
    profile: {
      name: 'Alex Rivera',
      headline: 'Full-stack engineer',
      location: 'Lisbon, Portugal',
      email: 'alex@example.com',
      phone: '+1 555 0100',
      photo: 'asset:photo0001',
      resume: 'asset:resume001',
      links: [{ label: 'GitHub', url: 'https://github.com/example' }],
    },
    sections: [
      { id: 'about1', type: 'text', title: 'About', visible: true, body: 'Hello.\n\nSecond.' },
      {
        id: 'exp1',
        type: 'timeline',
        title: 'Experience',
        visible: true,
        items: [{ title: 'Engineer', subtitle: 'Acme', period: '2020 – now', details: ['Built'] }],
      },
      { id: 'skills1', type: 'tags', title: 'Skills', visible: true, items: ['TypeScript'] },
      {
        id: 'proj1',
        type: 'cards',
        title: 'Projects',
        visible: true,
        items: [
          {
            title: 'Widget',
            subtitle: '2024',
            description: 'A widget.',
            url: 'https://example.com',
            image: 'asset:card00001',
          },
        ],
      },
      {
        id: 'gal1',
        type: 'gallery',
        title: 'Gallery',
        visible: false,
        items: [
          { image: 'asset:gallery01', caption: 'Talk' },
          { image: 'asset:photo0001', caption: 'Repeat' },
        ],
      },
      { id: 'contact1', type: 'contact', title: 'Contact', visible: true, body: 'Say hi.' },
    ],
  };
}
