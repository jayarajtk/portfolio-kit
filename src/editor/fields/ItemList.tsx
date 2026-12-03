import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { buttonClass, iconButtonClass } from '../ui';

interface ItemListProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  itemName: string;
  maxItems: number;
  renderItem: (item: T, update: (item: T) => void, index: number) => ReactNode;
}

/** Add / remove / reorder controls for a list of repeated items (jobs, projects, photos…). */
export function ItemList<T>({
  items,
  onChange,
  createItem,
  itemName,
  maxItems,
  renderItem,
}: ItemListProps<T>) {
  const update = (index: number, item: T) =>
    onChange(items.map((it, i) => (i === index ? item : it)));
  const move = (index: number, dir: -1 | 1) => {
    const copy = [...items];
    const [item] = copy.splice(index, 1);
    if (item === undefined) return;
    copy.splice(index + dir, 0, item);
    onChange(copy);
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-md border border-stone-200 bg-stone-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              {itemName} {index + 1}
            </span>
            <div className="flex">
              <button
                type="button"
                className={iconButtonClass}
                aria-label={`Move ${itemName} ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={iconButtonClass}
                aria-label={`Move ${itemName} ${index + 1} down`}
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={iconButtonClass}
                aria-label={`Remove ${itemName} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2">{renderItem(item, (next) => update(index, next), index)}</div>
        </div>
      ))}
      <button
        type="button"
        className={buttonClass}
        disabled={items.length >= maxItems}
        onClick={() => onChange([...items, createItem()])}
      >
        <Plus aria-hidden="true" className="h-4 w-4" /> Add {itemName.toLowerCase()}
      </button>
    </div>
  );
}
