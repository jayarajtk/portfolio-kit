import type { Profile, SectionOfType, SectionType } from '../../content/schema';
import type { TemplateLayout } from '../../templates/types';
import type { AssetResolver } from '../contentSource';

export interface SectionProps<T extends SectionType> {
  section: SectionOfType<T>;
  profile: Profile;
  layout: TemplateLayout;
  resolveAsset: AssetResolver;
}
