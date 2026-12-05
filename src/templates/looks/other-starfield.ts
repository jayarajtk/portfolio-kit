import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#93c5fd', mode: 'dark' };

export const otherStarfield = defineLook({
  id: 'other-starfield',
  group: 'other',
  label: 'Starfield',
  description: 'Night sky, with slowly drifting stars.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-light tracking-wide',
    cardClass: 'rounded-xl border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'center',
  },
  palette: {
    dark: {
      bg: '#03040a',
      surface: '#0b0d18',
    },
  },
  loadScene: () => import('./other-starfield.scene'),
});
