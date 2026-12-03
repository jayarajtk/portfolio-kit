import { useEffect, useState } from 'react';
import { assetIdOf, isAssetRef } from '../../content/assetRef';
import { getAsset } from '../assets/db';

/** Object URL for an uploaded asset, revoked when the reference changes or the component unmounts. */
export function useAssetUrl(ref: string | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!isAssetRef(ref) || typeof URL.createObjectURL !== 'function') return;
    let objectUrl: string | undefined;
    let cancelled = false;
    getAsset(assetIdOf(ref))
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((error: unknown) => console.warn('Could not load uploaded file', error));
    return () => {
      cancelled = true;
      setUrl(undefined);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ref]);
  return url;
}
