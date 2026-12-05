import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#15803d', mode: 'light' };

export const businessClean = defineLook({
  id: 'business-clean',
  group: 'business',
  label: 'Clean',
  description: 'Light and orderly, with stacked isometric blocks.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-semibold',
    cardClass: 'rounded-lg border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./business-clean.scene'),
});
