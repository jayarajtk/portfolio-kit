import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#0f766e', mode: 'light' };

export const healthcare = defineLook({
  id: 'healthcare',
  group: 'healthcare',
  label: 'Helix',
  description: 'Clean and calm, with a rotating DNA double helix.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-semibold',
    cardClass: 'rounded-2xl bg-[var(--surface)] shadow-sm',
    heroAlign: 'center',
  },
  loadScene: () => import('./Scene'),
});
