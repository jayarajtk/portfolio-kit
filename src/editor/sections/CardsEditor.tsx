import type { CardItem } from '../../content/schema';
import { ItemList } from '../fields/ItemList';
import { TextArea } from '../fields/TextArea';
import { TextField } from '../fields/TextField';
import { UploadField } from '../fields/UploadField';
import { UrlField } from '../fields/UrlField';
import type { SectionEditorProps } from './types';

const emptyItem = (): CardItem => ({ title: '', subtitle: '', description: '', url: '' });

export function CardsEditor({ section, onChange, onPatch }: SectionEditorProps<'cards'>) {
  return (
    <ItemList
      items={section.items}
      itemName="Card"
      maxItems={50}
      createItem={emptyItem}
      onChange={(items) => onChange({ ...section, items })}
      renderItem={(item, update, index) => (
        <>
          <TextField
            label="Title"
            value={item.title}
            onChange={(title) => update({ ...item, title })}
          />
          <TextField
            label="Subtitle"
            value={item.subtitle}
            onChange={(subtitle) => update({ ...item, subtitle })}
          />
          <TextArea
            label="Description"
            rows={3}
            value={item.description}
            onChange={(description) => update({ ...item, description })}
          />
          <UrlField
            label="Link (optional)"
            value={item.url}
            onChange={(url) => update({ ...item, url })}
          />
          <UploadField
            label="Image (optional)"
            kind="image"
            value={item.image}
            onChange={(image) =>
              // Upload results arrive later: patch the latest card so edits made meanwhile survive.
              onPatch((latest) => ({
                ...latest,
                items: latest.items.map((it, i) => (i === index ? { ...it, image } : it)),
              }))
            }
          />
        </>
      )}
    />
  );
}
