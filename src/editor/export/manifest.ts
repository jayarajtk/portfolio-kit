export interface ManifestChunk {
  file: string;
  css?: string[];
  assets?: string[];
  imports?: string[];
  dynamicImports?: string[];
}

export type ViteManifest = Record<string, ManifestChunk>;

/** Every built file an entry needs at runtime, including lazily loaded chunks (the 3D scenes). */
export function collectEntryFiles(manifest: ViteManifest, entryKey: string): string[] {
  if (!manifest[entryKey]) throw new Error(`Entry ${entryKey} is not in the build manifest`);
  const files = new Set<string>();
  const visited = new Set<string>();
  const pending = [entryKey];
  while (pending.length > 0) {
    const key = pending.pop() as string;
    if (visited.has(key)) continue;
    visited.add(key);
    const chunk = manifest[key];
    if (!chunk) continue;
    files.add(chunk.file);
    chunk.css?.forEach((file) => files.add(file));
    chunk.assets?.forEach((file) => files.add(file));
    pending.push(...(chunk.imports ?? []), ...(chunk.dynamicImports ?? []));
  }
  return [...files];
}
