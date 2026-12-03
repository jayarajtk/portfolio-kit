import { LinesField } from '../fields/LinesField';
import type { SectionEditorProps } from './types';

export function TagsEditor({ section, onChange }: SectionEditorProps<'tags'>) {
  return (
    <LinesField
      label={`${section.title} items, one per line`}
      items={section.items}
      rows={6}
      maxItems={100}
      maxLineLength={200}
      onChange={(items) => onChange({ ...section, items })}
    />
  );
}
