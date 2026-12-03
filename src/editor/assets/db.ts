import { clear, createStore, del, entries, get, set } from 'idb-keyval';
import { createId } from '../../content/sections';

/**
 * Uploaded files live in IndexedDB: localStorage is too small (~5 MB) and cannot hold binary data.
 * Files are stored as raw bytes plus MIME type rather than Blob objects, because some browsers
 * (older Safari) and test environments cannot store Blobs in IndexedDB reliably.
 */
const store = createStore('portfolio-kit-assets', 'assets');

interface StoredAsset {
  type: string;
  bytes: ArrayBuffer;
}

function isStoredAsset(value: unknown): value is StoredAsset {
  return (
    typeof value === 'object' &&
    value !== null &&
    'bytes' in value &&
    // Realm-safe check: IndexedDB may hand back buffers from another JS realm.
    Object.prototype.toString.call(value.bytes) === '[object ArrayBuffer]' &&
    'type' in value &&
    typeof value.type === 'string'
  );
}

export async function putAssetWithId(id: string, blob: Blob): Promise<void> {
  const record: StoredAsset = { type: blob.type, bytes: await blob.arrayBuffer() };
  await set(id, record, store);
}

export async function putAsset(blob: Blob): Promise<string> {
  const id = createId(16);
  await putAssetWithId(id, blob);
  return id;
}

export async function getAsset(id: string): Promise<Blob | undefined> {
  const record: unknown = await get(id, store);
  return isStoredAsset(record)
    ? new Blob([new Uint8Array(record.bytes)], { type: record.type })
    : undefined;
}

export async function deleteAsset(id: string): Promise<void> {
  await del(id, store);
}

export async function listAssets(): Promise<Array<{ id: string; size: number; type: string }>> {
  const all = await entries<string, unknown>(store);
  return all.flatMap(([id, record]) =>
    isStoredAsset(record) ? [{ id, size: record.bytes.byteLength, type: record.type }] : [],
  );
}

export async function totalAssetBytes(): Promise<number> {
  return (await listAssets()).reduce((sum, asset) => sum + asset.size, 0);
}

export async function clearAssets(): Promise<void> {
  await clear(store);
}
