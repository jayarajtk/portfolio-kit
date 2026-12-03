import { useEffect, useRef, useState } from 'react';
import { collectAssetIds } from '../../content/assetRef';
import type { Content } from '../../content/schema';
import { getAsset } from '../assets/db';

/** Object URLs for every uploaded file the content uses; stale URLs are revoked. */
export function useAssetUrls(content: Content): Record<string, string> {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const cache = useRef(new Map<string, string>());
  const key = collectAssetIds(content).sort().join(',');

  useEffect(() => {
    if (typeof URL.createObjectURL !== 'function') return;
    const ids = key ? key.split(',') : [];
    let cancelled = false;
    (async () => {
      for (const [id, url] of cache.current) {
        if (!ids.includes(id)) {
          URL.revokeObjectURL(url);
          cache.current.delete(id);
        }
      }
      for (const id of ids) {
        if (cache.current.has(id)) continue;
        const blob = await getAsset(id);
        if (blob) cache.current.set(id, URL.createObjectURL(blob));
      }
      if (!cancelled) setUrls(Object.fromEntries(cache.current));
    })().catch((error: unknown) => console.warn('Could not load uploaded files', error));
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => {
    const current = cache.current;
    return () => current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  return urls;
}
