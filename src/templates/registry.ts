import type { TemplateId } from '../content/schema';
import { business } from './business/template';
import { creative } from './creative/template';
import { developer } from './developer/template';
import { educator } from './educator/template';
import type { TemplateGroup } from './groups';
import { healthcare } from './healthcare/template';
import { developerTerminal } from './looks/developer-terminal';
import { developerMinimal } from './looks/developer-minimal';
import { educatorChalkboard } from './looks/educator-chalkboard';
import { educatorClassic } from './looks/educator-classic';
import { healthcareSoft } from './looks/healthcare-soft';
import { healthcareClinical } from './looks/healthcare-clinical';
import { creativeGallery } from './looks/creative-gallery';
import { creativeNeon } from './looks/creative-neon';
import { businessExecutive } from './looks/business-executive';
import { businessClean } from './looks/business-clean';
import { otherMinimal } from './looks/other-minimal';
import { otherBold } from './looks/other-bold';
import { otherStarfield } from './looks/other-starfield';
import type { TemplateDefinition } from './types';

export { makeStarter } from './define';

/** Every look, grouped in group order with each profession's original look first. */
export const TEMPLATES: readonly TemplateDefinition[] = [
  developer,
  developerTerminal,
  developerMinimal,
  educator,
  educatorChalkboard,
  educatorClassic,
  healthcare,
  healthcareSoft,
  healthcareClinical,
  creative,
  creativeGallery,
  creativeNeon,
  business,
  businessExecutive,
  businessClean,
  otherMinimal,
  otherBold,
  otherStarfield,
];

const BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

export function getTemplate(id: TemplateId): TemplateDefinition {
  const template = BY_ID.get(id);
  if (!template) throw new Error(`Unknown template: ${id}`);
  return template;
}

export function looksInGroup(group: TemplateGroup): readonly TemplateDefinition[] {
  return TEMPLATES.filter((template) => template.group === group);
}
