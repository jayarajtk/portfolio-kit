import type { Theme } from '../../content/schema';
import { defineLook } from '../define';

const defaultTheme: Theme = { accent: '#22c55e', mode: 'dark' };

export const developerTerminal = defineLook({
  id: 'developer-terminal',
  group: 'developer',
  label: 'Terminal',
  description: 'Green on black, with a grid of glowing cubes.',
  defaultTheme,
  layout: {
    fontClass: 'font-mono',
    headingClass: 'font-mono tracking-tight',
    cardClass: 'rounded-none border border-[var(--border)] bg-[var(--surface)]',
    heroAlign: 'left',
  },
  palette: {
    dark: {
      bg: '#050805',
      fg: '#d1fae5',
      muted: '#86efac',
      surface: '#0b130b',
      border: '#14532d',
    },
  },
  loadScene: () => import('./developer-terminal.scene'),
});
