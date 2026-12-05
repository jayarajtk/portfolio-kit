export const TEMPLATE_GROUPS = [
  'developer',
  'educator',
  'healthcare',
  'creative',
  'business',
  'other',
] as const;
export type TemplateGroup = (typeof TEMPLATE_GROUPS)[number];

export const GROUP_LABELS: Record<TemplateGroup, string> = {
  developer: 'Developer',
  educator: 'Educator / Academic',
  healthcare: 'Healthcare',
  creative: 'Creative / Designer',
  business: 'Business / Consultant',
  other: 'Other',
};
