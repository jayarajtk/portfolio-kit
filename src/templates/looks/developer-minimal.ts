import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#4f46e5', mode: 'light' };

export const developerMinimal = defineLook({
  id: 'developer-minimal',
  group: 'developer',
  label: 'Minimal',
  description: 'Light and quiet, with one slowly turning knot.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-semibold tracking-tight',
    cardClass: 'rounded-xl border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./developer-minimal.scene'),
});
