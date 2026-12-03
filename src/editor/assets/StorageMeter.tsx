import { useEffect, useState } from 'react';
import { collectAssetIds } from '../../content/assetRef';
import { useEditorStore } from '../store';
import { MAX_TOTAL_BYTES } from './limits';
import { usedAssetBytes } from './usage';

const MB = 1024 * 1024;

export function StorageMeter() {
  const key = useEditorStore((s) => collectAssetIds(s.content).sort().join(','));
  const [used, setUsed] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    usedAssetBytes(key ? key.split(',') : [])
      .then((bytes) => {
        if (!cancelled) setUsed(bytes);
      })
      .catch((error: unknown) => console.warn('Could not measure uploads', error));
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (used === null) return null;
  return (
    <p className="text-xs text-stone-500">
      Uploads: {(used / MB).toFixed(1)} MB of {MAX_TOTAL_BYTES / MB} MB used
    </p>
  );
}
