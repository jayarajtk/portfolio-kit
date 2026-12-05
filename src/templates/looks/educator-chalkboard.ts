import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#fde68a', mode: 'dark' };

export const educatorChalkboard = defineLook({
  id: 'educator-chalkboard',
  group: 'educator',
  label: 'Chalkboard',
  description: 'A green board with chalk-white text and orbiting rings.',
  defaultTheme,
  layout: {
    fontClass: 'font-serif',
    headingClass: 'font-serif',
    cardClass: 'rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  palette: {
    dark: {
      bg: '#1f3a2e',
      fg: '#f5f5f0',
      muted: '#c7d2c9',
      surface: '#27473a',
      border: '#3b5f4f',
    },
  },
  loadScene: () => import('./educator-chalkboard.scene'),
});
