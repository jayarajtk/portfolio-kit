import type { Section, SectionType } from './schema';

const ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function createId(length = 12): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => ID_ALPHABET[byte % ID_ALPHABET.length]).join('');
}

export const DEFAULT_SECTION_TITLES: Record<SectionType, string> = {
  text: 'About',
  timeline: 'Experience',
  tags: 'Skills',
  cards: 'Projects',
  gallery: 'Gallery',
  contact: 'Contact',
};

export function createEmptySection(type: SectionType): Section {
  const base = { id: createId(), title: DEFAULT_SECTION_TITLES[type], visible: true };
  switch (type) {
    case 'text':
    case 'contact':
      return { ...base, type, body: '' };
    case 'timeline':
    case 'tags':
    case 'cards':
    case 'gallery':
      return { ...base, type, items: [] };
  }
}
