import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#22d3ee', mode: 'dark' };

export const developer = defineLook({
  id: 'developer',
  group: 'developer',
  label: 'Wireframe',
  description: 'Dark and technical, with floating wireframe shapes.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-mono tracking-tight',
    cardClass: 'rounded-lg border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./Scene'),
});
