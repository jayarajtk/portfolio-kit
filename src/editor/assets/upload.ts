import { toAssetRef, type AssetRef } from '../../content/assetRef';
import { putAsset } from './db';
import { downscaleImage } from './image';
import { UploadError } from './errors';
import { usedAssetBytes } from './usage';
import { ALLOWED_IMAGE_TYPES, MAX_PDF_BYTES, MAX_TOTAL_BYTES } from './limits';

export interface UploadDeps {
  downscale: (blob: Blob) => Promise<Blob>;
  put: (blob: Blob) => Promise<string>;
  total: () => Promise<number>;
}

const defaultDeps: UploadDeps = {
  downscale: downscaleImage,
  put: putAsset,
  total: () => usedAssetBytes(),
};

function toStorageError(error: unknown): UploadError {
  const quota = error instanceof DOMException && error.name === 'QuotaExceededError';
  return quota
    ? new UploadError('quota', 'Your browser has run out of storage space.', { cause: error })
    : new UploadError('storage-unavailable', 'This browser does not allow saving files.', {
        cause: error,
      });
}

async function prepare(file: File, kind: 'image' | 'pdf', deps: UploadDeps): Promise<Blob> {
  if (kind === 'pdf') {
    if (file.type !== 'application/pdf') {
      throw new UploadError('unsupported', 'Please choose a PDF file.');
    }
    if (file.size > MAX_PDF_BYTES) throw new UploadError('too-large', 'PDFs can be up to 5 MB.');
    return file;
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new UploadError('unsupported', 'Please choose a JPEG, PNG, WebP, GIF or AVIF image.');
  }
  return deps.downscale(file);
}

/** Validates, shrinks (images) and stores an uploaded file, returning its asset reference. */
export async function addUpload(
  file: File,
  kind: 'image' | 'pdf',
  overrides: Partial<UploadDeps> = {},
): Promise<AssetRef> {
  const deps = { ...defaultDeps, ...overrides };
  const blob = await prepare(file, kind, deps);

  let used: number;
  try {
    used = await deps.total();
  } catch (error) {
    throw toStorageError(error);
  }
  if (used + blob.size > MAX_TOTAL_BYTES) {
    throw new UploadError('too-large', 'Your uploads would exceed the 20 MB total limit.');
  }

  try {
    return toAssetRef(await deps.put(blob));
  } catch (error) {
    throw toStorageError(error);
  }
}

export { UploadError, type UploadErrorCode } from './errors';
