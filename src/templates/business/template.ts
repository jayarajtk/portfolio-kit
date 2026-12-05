import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#1d4ed8', mode: 'light' };

export const business = defineLook({
  id: 'business',
  group: 'business',
  label: 'Bars',
  description: 'Structured and confident, with a rising 3D bar chart.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-bold',
    cardClass: 'rounded-md border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./Scene'),
});
