import type { Section } from '../../content/schema';
import { CardsEditor } from './CardsEditor';
import { ContactEditor } from './ContactEditor';
import { GalleryEditor } from './GalleryEditor';
import { TagsEditor } from './TagsEditor';
import { TextEditor } from './TextEditor';
import { TimelineEditor } from './TimelineEditor';

type Patch = (fn: (section: Section) => Section) => void;

/** Narrows a section-wide patch to one section type; other types are left untouched. */
function patchOf<T extends Section['type']>(onPatch: Patch, type: T) {
  return (fn: (section: Extract<Section, { type: T }>) => Extract<Section, { type: T }>) =>
    onPatch((latest) =>
      latest.type === type ? fn(latest as Extract<Section, { type: T }>) : latest,
    );
}

export function SectionEditor({
  section,
  onChange,
  onPatch,
}: {
  section: Section;
  onChange: (section: Section) => void;
  onPatch: Patch;
}) {
  switch (section.type) {
    case 'text':
      return (
        <TextEditor section={section} onChange={onChange} onPatch={patchOf(onPatch, 'text')} />
      );
    case 'timeline':
      return (
        <TimelineEditor
          section={section}
          onChange={onChange}
          onPatch={patchOf(onPatch, 'timeline')}
        />
      );
    case 'tags':
      return (
        <TagsEditor section={section} onChange={onChange} onPatch={patchOf(onPatch, 'tags')} />
      );
    case 'cards':
      return (
        <CardsEditor section={section} onChange={onChange} onPatch={patchOf(onPatch, 'cards')} />
      );
    case 'gallery':
      return (
        <GalleryEditor
          section={section}
          onChange={onChange}
          onPatch={patchOf(onPatch, 'gallery')}
        />
      );
    case 'contact':
      return (
        <ContactEditor
          section={section}
          onChange={onChange}
          onPatch={patchOf(onPatch, 'contact')}
        />
      );
  }
}
