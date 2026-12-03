import type { Content } from './schema';

export type AssetRef = `asset:${string}`;

const ASSET_REF_PATTERN = /^asset:[a-z0-9]{8,32}$/;

export function isAssetRef(value: unknown): value is AssetRef {
  return typeof value === 'string' && ASSET_REF_PATTERN.test(value);
}

export function assetIdOf(ref: AssetRef): string {
  return ref.slice('asset:'.length);
}

export function toAssetRef(id: string): AssetRef {
  return `asset:${id}`;
}

/** Every uploaded file the content points at, without duplicates. */
export function collectAssetIds(content: Content): string[] {
  const refs: Array<string | undefined> = [content.profile.photo, content.profile.resume];
  for (const section of content.sections) {
    if (section.type === 'cards') refs.push(...section.items.map((item) => item.image));
    if (section.type === 'gallery') refs.push(...section.items.map((item) => item.image));
  }
  return [...new Set(refs.filter(isAssetRef).map(assetIdOf))];
}
