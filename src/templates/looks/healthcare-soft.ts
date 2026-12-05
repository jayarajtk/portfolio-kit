import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#0e7490', mode: 'light' };

export const healthcareSoft = defineLook({
  id: 'healthcare-soft',
  group: 'healthcare',
  label: 'Soft',
  description: 'Gentle pastels, with a heartbeat line sweeping across.',
  defaultTheme,
  layout: {
    fontClass: 'font-sans',
    headingClass: 'font-sans font-medium',
    cardClass: 'rounded-3xl bg-[var(--surface)] shadow-sm',
    heroAlign: 'center',
  },
  palette: {
    light: {
      bg: '#fdf6f9',
      surface: '#ffffff',
    },
  },
  loadScene: () => import('./healthcare-soft.scene'),
});
