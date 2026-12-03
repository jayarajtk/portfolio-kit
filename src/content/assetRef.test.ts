import { describe, expect, it } from 'vitest';
import { assetIdOf, collectAssetIds, isAssetRef } from './assetRef';
import { fullContentFixture } from './fixtures';

describe('asset refs', () => {
  it('recognises valid asset refs only', () => {
    expect(isAssetRef('asset:abcd1234')).toBe(true);
    expect(isAssetRef('asset:AB')).toBe(false);
    expect(isAssetRef('https://example.com/a.png')).toBe(false);
    expect(isAssetRef(undefined)).toBe(false);
  });

  it('extracts the id', () => {
    expect(assetIdOf('asset:abcd1234')).toBe('abcd1234');
  });

  it('collectAssetIds returns unique ids from photo, resume, cards and gallery', () => {
    expect(collectAssetIds(fullContentFixture()).sort()).toEqual(
      ['card00001', 'gallery01', 'photo0001', 'resume001'].sort(),
    );
  });
});
