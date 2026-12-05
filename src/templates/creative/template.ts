import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#f472b6', mode: 'dark' };

export const creative = defineLook({
  id: 'creative',
  group: 'creative',
  label: 'Blob',
  description: 'Bold and image-first, with a glossy morphing blob.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-black uppercase tracking-tight',
    cardClass: 'rounded-3xl bg-[var(--surface)]',
    heroAlign: 'center',
  },
  loadScene: () => import('./Scene'),
});
