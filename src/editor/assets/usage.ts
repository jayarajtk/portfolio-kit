import { collectAssetIds } from '../../content/assetRef';
import { useEditorStore } from '../store';
import { deleteAsset, listAssets } from './db';

function currentAssetIds(): string[] {
  return collectAssetIds(useEditorStore.getState().content);
}

/** Bytes used by files the portfolio actually references; replaced or removed files don't count. */
export async function usedAssetBytes(ids: string[] = currentAssetIds()): Promise<number> {
  const used = new Set(ids);
  return (await listAssets())
    .filter((asset) => used.has(asset.id))
    .reduce((sum, asset) => sum + asset.size, 0);
}

/**
 * Deletes stored files the content no longer references. Only call this when no upload can be
 * in flight (on editor start, or right after an import), or a just-uploaded file could be removed.
 */
export async function pruneUnusedAssets(keepIds: string[] = currentAssetIds()): Promise<void> {
  const keep = new Set(keepIds);
  for (const asset of await listAssets()) {
    if (!keep.has(asset.id)) await deleteAsset(asset.id);
  }
}
