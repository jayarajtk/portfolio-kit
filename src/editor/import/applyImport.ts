import { collectAssetIds } from '../../content/assetRef';
import type { Content } from '../../content/schema';

export interface ApplyImportDeps {
  put(id: string, blob: Blob): Promise<void>;
  prune(keepIds: string[]): Promise<void>;
  replace(content: Content): void;
}

/**
 * Stores the imported files first and only then swaps the content in, so a failed write (quota,
 * blocked storage) leaves the current work and its files untouched. Old files are removed last.
 */
export async function applyImport(
  imported: { content: Content; assets: Array<{ id: string; blob: Blob }> },
  deps: ApplyImportDeps,
): Promise<void> {
  for (const asset of imported.assets) await deps.put(asset.id, asset.blob);
  deps.replace(imported.content);
  await deps.prune(collectAssetIds(imported.content));
}
