import type { TimelineItem } from '../../content/schema';
import { ItemList } from '../fields/ItemList';
import { LinesField } from '../fields/LinesField';
import { TextField } from '../fields/TextField';
import type { SectionEditorProps } from './types';

const emptyItem = (): TimelineItem => ({ title: '', subtitle: '', period: '', details: [] });

export function TimelineEditor({ section, onChange }: SectionEditorProps<'timeline'>) {
  return (
    <ItemList
      items={section.items}
      itemName="Entry"
      maxItems={50}
      createItem={emptyItem}
      onChange={(items) => onChange({ ...section, items })}
      renderItem={(item, update) => (
        <>
          <TextField
            label="Role or qualification"
            value={item.title}
            onChange={(title) => update({ ...item, title })}
          />
          <TextField
            label="Organisation"
            value={item.subtitle}
            onChange={(subtitle) => update({ ...item, subtitle })}
          />
          <TextField
            label="Dates"
            placeholder="2021 – Present"
            value={item.period}
            onChange={(period) => update({ ...item, period })}
          />
          <LinesField
            label="Highlights, one per line"
            maxItems={30}
            maxLineLength={1000}
            items={item.details}
            onChange={(details) => update({ ...item, details })}
          />
        </>
      )}
    />
  );
}
