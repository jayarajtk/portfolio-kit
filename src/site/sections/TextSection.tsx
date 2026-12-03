import { Paragraphs } from '../Paragraphs';
import type { SectionProps } from './types';

export function TextSection({ section }: SectionProps<'text'>) {
  return (
    <div className="max-w-3xl space-y-4 text-lg leading-relaxed">
      <Paragraphs body={section.body} />
    </div>
  );
}
