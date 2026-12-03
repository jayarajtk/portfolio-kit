import type { Section } from '../../content/schema';
import { CardsEditor } from './CardsEditor';
import { ContactEditor } from './ContactEditor';
import { GalleryEditor } from './GalleryEditor';
import { TagsEditor } from './TagsEditor';
import { TextEditor } from './TextEditor';
import { TimelineEditor } from './TimelineEditor';

export function SectionEditor({
  section,
  onChange,
}: {
  section: Section;
  onChange: (section: Section) => void;
}) {
  switch (section.type) {
    case 'text':
      return <TextEditor section={section} onChange={onChange} />;
    case 'timeline':
      return <TimelineEditor section={section} onChange={onChange} />;
    case 'tags':
      return <TagsEditor section={section} onChange={onChange} />;
    case 'cards':
      return <CardsEditor section={section} onChange={onChange} />;
    case 'gallery':
      return <GalleryEditor section={section} onChange={onChange} />;
    case 'contact':
      return <ContactEditor section={section} onChange={onChange} />;
  }
}
