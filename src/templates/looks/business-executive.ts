import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#d4a017', mode: 'dark' };

export const businessExecutive = defineLook({
  id: 'business-executive',
  group: 'business',
  label: 'Executive',
  description: 'Navy and gold, with a rising line graph.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-serif',
    cardClass: 'rounded-md border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  palette: {
    dark: {
      bg: '#0b1530',
      surface: '#111e40',
      border: '#1e2f5c',
    },
  },
  loadScene: () => import('./business-executive.scene'),
});
