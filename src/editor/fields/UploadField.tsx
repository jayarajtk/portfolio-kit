import { FileText, ImagePlus, Loader2, X } from 'lucide-react';
import { useId, useState } from 'react';
import type { AssetRef } from '../../content/assetRef';
import { UPLOAD_ERROR_MESSAGES } from '../assets/messages';
import { addUpload, UploadError } from '../assets/upload';
import { iconButtonClass, labelClass } from '../ui';
import { useAssetUrl } from './useAssetUrl';

interface UploadFieldProps {
  label: string;
  kind: 'image' | 'pdf';
  value: string | undefined;
  onChange: (ref: AssetRef | undefined) => void;
  upload?: (file: File, kind: 'image' | 'pdf') => Promise<AssetRef>;
}

export function UploadField({
  label,
  kind,
  value,
  onChange,
  upload = addUpload,
}: UploadFieldProps) {
  const id = useId();
  const preview = useAssetUrl(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(undefined);
    try {
      onChange(await upload(file, kind));
    } catch (caught) {
      setError(
        caught instanceof UploadError
          ? UPLOAD_ERROR_MESSAGES[caught.code]
          : 'Something went wrong while saving that file.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex items-center gap-3">
        {value && kind === 'image' && preview && (
          <img src={preview} alt="" className="h-14 w-14 rounded-md object-cover" />
        )}
        {value && kind === 'pdf' && (
          <span className="inline-flex items-center gap-1 text-sm text-stone-700">
            <FileText aria-hidden="true" className="h-4 w-4" /> PDF uploaded
          </span>
        )}
        <label
          htmlFor={id}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-stone-400 px-3 py-2 text-sm text-stone-700 hover:border-indigo-500 hover:text-indigo-700 focus-within:ring-2 focus-within:ring-indigo-400"
        >
          {busy ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus aria-hidden="true" className="h-4 w-4" />
          )}
          {value ? 'Replace' : 'Upload'}
          <input
            id={id}
            type="file"
            aria-label={label}
            accept={
              kind === 'pdf'
                ? 'application/pdf'
                : 'image/jpeg,image/png,image/webp,image/gif,image/avif'
            }
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void onFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {value && (
          <button
            type="button"
            className={iconButtonClass}
            aria-label={`Remove ${label}`}
            onClick={() => onChange(undefined)}
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
