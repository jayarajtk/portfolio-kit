import type { TemplateGroup } from '../groups';
import { businessSample } from './business';
import { creativeSample } from './creative';
import { developerSample } from './developer';
import { educatorSample } from './educator';
import { healthcareSample } from './healthcare';
import { otherSample } from './other';
import type { GroupSample } from './types';

const SAMPLES: Record<TemplateGroup, GroupSample> = {
  developer: developerSample,
  educator: educatorSample,
  healthcare: healthcareSample,
  creative: creativeSample,
  business: businessSample,
  other: otherSample,
};

export function sampleFor(group: TemplateGroup): GroupSample {
  return SAMPLES[group];
}
