import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#fb923c', mode: 'dark' };

export const otherBold = defineLook({
  id: 'other-bold',
  group: 'other',
  label: 'Bold',
  description: 'Vivid and dark, with a rolling wave.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-black uppercase tracking-tight',
    cardClass: 'rounded-2xl bg-[var(--surface)]',
    heroAlign: 'center',
  },
  palette: {
    dark: {
      bg: '#170a2e',
      surface: '#22103f',
      border: '#3b1d63',
    },
  },
  loadScene: () => import('../scenes/placeholder'),
});
