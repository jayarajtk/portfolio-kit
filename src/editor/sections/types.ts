import type { SectionOfType, SectionType } from '../../content/schema';

export interface SectionEditorProps<T extends SectionType> {
  section: SectionOfType<T>;
  onChange: (section: SectionOfType<T>) => void;
  /** Updates the latest saved version of this section (safe after an await). */
  onPatch: (fn: (section: SectionOfType<T>) => SectionOfType<T>) => void;
}
