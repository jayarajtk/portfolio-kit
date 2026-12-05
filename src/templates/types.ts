import type { ComponentType } from 'react';
import type { Content, TemplateId, Theme } from '../content/schema';
import type { TemplateGroup } from './groups';

export interface SceneProps {
  accent: string;
  mode: Theme['mode'];
  quality: 'low' | 'high';
}

/** Small per-template style choices, applied as Tailwind class names by the site renderer. */
export interface TemplateLayout {
  fontClass: string;
  headingClass: string;
  cardClass: string;
  heroAlign: 'left' | 'center';
}

export interface Palette {
  bg: string;
  fg: string;
  muted: string;
  surface: string;
  border: string;
}

/** A look can replace some base palette colours, separately for light and dark mode. */
export type PaletteOverrides = Partial<Record<Theme['mode'], Partial<Palette>>>;

export interface TemplateDefinition {
  id: TemplateId;
  group: TemplateGroup;
  /** The look's name, e.g. "Terminal". The group label comes from GROUP_LABELS. */
  label: string;
  description: string;
  defaultTheme: Theme;
  starterContent: Content;
  layout: TemplateLayout;
  palette?: PaletteOverrides;
  loadScene: () => Promise<{ default: ComponentType<SceneProps> }>;
}
