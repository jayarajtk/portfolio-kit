import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#1d4ed8', mode: 'light' };

export const healthcareClinical = defineLook({
  id: 'healthcare-clinical',
  group: 'healthcare',
  label: 'Clinical',
  description: 'Crisp white and blue, with a molecule cluster.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-bold',
    cardClass: 'rounded-md border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  palette: {
    light: {
      bg: '#f8fafc',
    },
  },
  loadScene: () => import('./healthcare-clinical.scene'),
});
