import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#b45309', mode: 'light' };

export const educator = defineLook({
  id: 'educator',
  group: 'educator',
  label: 'Globe',
  description: 'Light and editorial, with a slowly turning globe of points.',
  defaultTheme,
  layout: {
    fontClass: 'font-serif',
    headingClass: 'font-serif',
    cardClass: 'border-l-4 border-[var(--accent)] bg-[var(--surface)] rounded-r-lg',
    heroAlign: 'left',
  },
  loadScene: () => import('./Scene'),
});
