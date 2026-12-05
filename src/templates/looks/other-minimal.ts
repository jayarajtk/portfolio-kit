import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#4b5563', mode: 'light' };

export const otherMinimal = defineLook({
  id: 'other-minimal',
  group: 'other',
  label: 'Minimal',
  description: 'Simple and light, with a soft field of floating dots.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-semibold',
    cardClass: 'rounded-lg border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  loadScene: () => import('./other-minimal.scene'),
});
