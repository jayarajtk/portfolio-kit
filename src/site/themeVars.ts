import type { CSSProperties } from 'react';
import type { Theme } from '../content/schema';
import { readableTextOn } from '../shared/color';

export const PALETTES = {
  light: { bg: '#fafaf9', fg: '#1c1917', muted: '#57534e', surface: '#ffffff', border: '#e7e5e4' },
  dark: { bg: '#0b0f17', fg: '#e5e7eb', muted: '#9ca3af', surface: '#121826', border: '#1f2937' },
} as const;

export function themeToCssVars(theme: Theme): CSSProperties {
  const palette = PALETTES[theme.mode];
  return {
    '--accent': theme.accent,
    '--accent-fg': readableTextOn(theme.accent),
    '--bg': palette.bg,
    '--fg': palette.fg,
    '--muted': palette.muted,
    '--surface': palette.surface,
    '--border': palette.border,
    colorScheme: theme.mode,
  } as CSSProperties;
}
