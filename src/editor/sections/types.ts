import type { SectionOfType, SectionType } from '../../content/schema';

export interface SectionEditorProps<T extends SectionType> {
  section: SectionOfType<T>;
  onChange: (section: SectionOfType<T>) => void;
}
