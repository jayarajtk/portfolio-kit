import { TextArea } from '../fields/TextArea';
import type { SectionEditorProps } from './types';

export function ContactEditor({ section, onChange }: SectionEditorProps<'contact'>) {
  return (
    <TextArea
      label="Message"
      rows={3}
      value={section.body}
      hint="Your email, phone and links from the Profile panel are shown here automatically."
      onChange={(body) => onChange({ ...section, body })}
    />
  );
}
