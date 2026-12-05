import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#e879f9', mode: 'dark' };

export const creativeNeon = defineLook({
  id: 'creative-neon',
  group: 'creative',
  label: 'Neon',
  description: 'Deep purple, with glowing neon rings.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-black tracking-tight',
    cardClass: 'rounded-2xl border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'center',
  },
  palette: {
    dark: {
      bg: '#120318',
      surface: '#1d0826',
      border: '#3b0f4a',
    },
  },
  loadScene: () => import('../scenes/placeholder'),
});
