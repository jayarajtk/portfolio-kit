import { TextArea } from '../fields/TextArea';
import type { SectionEditorProps } from './types';

export function TextEditor({ section, onChange }: SectionEditorProps<'text'>) {
  return (
    <TextArea
      label="Text"
      rows={6}
      value={section.body}
      hint="Leave a blank line between paragraphs."
      onChange={(body) => onChange({ ...section, body })}
    />
  );
}
