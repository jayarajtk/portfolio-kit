import type { TemplateId } from '../content/schema';
import { business } from './business/template';
import { creative } from './creative/template';
import { developer } from './developer/template';
import { educator } from './educator/template';
import { healthcare } from './healthcare/template';
import type { TemplateDefinition } from './types';

export const TEMPLATES: readonly TemplateDefinition[] = [
  developer,
  educator,
  healthcare,
  creative,
  business,
];

const BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

export function getTemplate(id: TemplateId): TemplateDefinition {
  const template = BY_ID.get(id);
  if (!template) throw new Error(`Unknown template: ${id}`);
  return template;
}
