import type { CSSProperties } from 'react';
import type { TemplateId, Theme } from '../content/schema';
import { readableTextOn } from '../shared/color';
import { getTemplate } from '../templates/registry';
import type { Palette } from '../templates/types';

export const PALETTES: Record<Theme['mode'], Palette> = {
  light: { bg: '#fafaf9', fg: '#1c1917', muted: '#57534e', surface: '#ffffff', border: '#e7e5e4' },
  dark: { bg: '#0b0f17', fg: '#e5e7eb', muted: '#9ca3af', surface: '#121826', border: '#1f2937' },
};

/** The base palette for the mode, with the look's own colours for that mode on top. */
export function paletteFor(templateId: TemplateId, mode: Theme['mode']): Palette {
  return { ...PALETTES[mode], ...getTemplate(templateId).palette?.[mode] };
}

export function themeToCssVars(theme: Theme, palette: Palette): CSSProperties {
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
