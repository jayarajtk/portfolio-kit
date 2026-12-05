import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#c2410c', mode: 'light' };

export const creativeGallery = defineLook({
  id: 'creative-gallery',
  group: 'creative',
  label: 'Gallery',
  description: 'Bright and image-first, with floating picture frames.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-black uppercase tracking-tight',
    cardClass: 'bg-[var(--surface)]',
    heroAlign: 'left',
  },
  palette: {
    light: {
      bg: '#ffffff',
      surface: '#f5f5f4',
    },
  },
  loadScene: () => import('./creative-gallery.scene'),
});
