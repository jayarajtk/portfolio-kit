import type { Content, TemplateId, Theme } from '../content/schema';
import type { TemplateGroup } from './groups';
import { sampleFor } from './samples';
import type { TemplateDefinition } from './types';

export function makeStarter(id: TemplateId, group: TemplateGroup, theme: Theme): Content {
  return { ...structuredClone(sampleFor(group)), template: id, theme };
}

/** Builds a look's definition; its starter content is the group's sample in the look's colours. */
export function defineLook(look: Omit<TemplateDefinition, 'starterContent'>): TemplateDefinition {
  return { ...look, starterContent: makeStarter(look.id, look.group, look.defaultTheme) };
}
