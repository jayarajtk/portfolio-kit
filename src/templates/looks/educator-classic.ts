import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#7c2d12', mode: 'light' };

export const educatorClassic = defineLook({
  id: 'educator-classic',
  group: 'educator',
  label: 'Classic',
  description: 'Cream paper and serif type, with a molecule chain.',
  defaultTheme,
  layout: {
    fontClass: 'font-serif',
    headingClass: 'font-serif italic',
    cardClass: 'border-t-2 border-[var(--accent)] bg-[var(--surface)]',
    heroAlign: 'center',
  },
  palette: {
    light: {
      bg: '#fbf8f1',
    },
  },
  loadScene: () => import('./educator-classic.scene'),
});
