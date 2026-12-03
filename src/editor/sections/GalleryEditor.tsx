import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { addUpload, UploadError } from '../assets/upload';
import { TextField } from '../fields/TextField';
import { UPLOAD_ERROR_MESSAGES } from '../assets/messages';
import { useAssetUrl } from '../fields/useAssetUrl';
import { iconButtonClass } from '../ui';
import type { SectionEditorProps } from './types';

const MAX_PHOTOS = 60;

function Thumb({ assetRef }: { assetRef: string }) {
  const url = useAssetUrl(assetRef);
  return url ? (
    <img src={url} alt="" className="h-16 w-16 shrink-0 rounded-md object-cover" />
  ) : (
    <div className="h-16 w-16 shrink-0 rounded-md bg-stone-200" />
  );
}

export function GalleryEditor({ section, onChange, onPatch }: SectionEditorProps<'gallery'>) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const items = section.items;
  const setItems = (next: typeof items) => onChange({ ...section, items: next });

  async function addFiles(files: File[]) {
    setBusy(true);
    setError(undefined);
    const added: typeof items = [];
    for (const file of files.slice(0, Math.max(0, MAX_PHOTOS - items.length))) {
      try {
        added.push({ image: await addUpload(file, 'image'), caption: '' });
      } catch (caught) {
        setError(
          caught instanceof UploadError
            ? `${file.name}: ${UPLOAD_ERROR_MESSAGES[caught.code]}`
            : `${file.name}: could not be saved.`,
        );
      }
    }
    onPatch((latest) => ({ ...latest, items: [...latest.items, ...added] }));
    setBusy(false);
  }

  function move(index: number, dir: -1 | 1) {
    const copy = [...items];
    const [item] = copy.splice(index, 1);
    if (item) copy.splice(index + dir, 0, item);
    setItems(copy);
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={`${item.image}-${index}`} className="flex items-center gap-3">
          <Thumb assetRef={item.image} />
          <div className="flex-1">
            <TextField
              label={`Caption for photo ${index + 1}`}
              value={item.caption}
              onChange={(caption) =>
                setItems(items.map((it, i) => (i === index ? { ...it, caption } : it)))
              }
            />
          </div>
          <div className="flex flex-col">
            <button
              type="button"
              className={iconButtonClass}
              aria-label={`Move photo ${index + 1} up`}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              <ArrowUp aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              className={iconButtonClass}
              aria-label={`Move photo ${index + 1} down`}
              disabled={index === items.length - 1}
              onClick={() => move(index, 1)}
            >
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            className={iconButtonClass}
            aria-label={`Remove photo ${index + 1}`}
            onClick={() => setItems(items.filter((_, i) => i !== index))}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      ))}
      <label
        htmlFor={inputId}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-stone-400 px-3 py-2 text-sm text-stone-700 focus-within:ring-2 focus-within:ring-indigo-400 hover:border-indigo-500"
      >
        {busy ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus aria-hidden="true" className="h-4 w-4" />
        )}
        Add photos
        <input
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="sr-only"
          disabled={busy || items.length >= MAX_PHOTOS}
          onChange={(event) => {
            void addFiles(Array.from(event.target.files ?? []));
            event.target.value = '';
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
