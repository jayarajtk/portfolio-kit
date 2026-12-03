import type { ComponentType } from 'react';
import type { Content, TemplateId, Theme } from '../content/schema';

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

export interface TemplateDefinition {
  id: TemplateId;
  label: string;
  description: string;
  defaultTheme: Theme;
  starterContent: Content;
  layout: TemplateLayout;
  loadScene: () => Promise<{ default: ComponentType<SceneProps> }>;
}
