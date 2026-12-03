import { beforeEach, describe, expect, it } from 'vitest';
import { clearAssets, getAsset, totalAssetBytes } from './db';
import { MAX_PDF_BYTES, MAX_TOTAL_BYTES } from './limits';
import { addUpload, UploadError, type UploadDeps } from './upload';

function file(size: number, type: string, name = 'f'): File {
  return new File([new Uint8Array(size)], name, { type });
}

const passThrough: UploadDeps['downscale'] = async (blob) => blob;

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    return error instanceof UploadError ? error.code : `not an UploadError: ${String(error)}`;
  }
}

beforeEach(async () => {
  await clearAssets();
});

describe('addUpload', () => {
  it('stores an image and returns an asset ref', async () => {
    const ref = await addUpload(file(1000, 'image/jpeg'), 'image', { downscale: passThrough });
    expect(ref).toMatch(/^asset:[a-z0-9]{16}$/);
    const blob = await getAsset(ref.slice('asset:'.length));
    expect(blob?.size).toBe(1000);
  });

  it('stores the downscaled blob, not the original', async () => {
    const small = new Blob([new Uint8Array(10)], { type: 'image/webp' });
    const ref = await addUpload(file(5000, 'image/png'), 'image', {
      downscale: async () => small,
    });
    expect((await getAsset(ref.slice('asset:'.length)))?.size).toBe(10);
  });

  it('rejects a 6 MB PDF with too-large', async () => {
    expect(await codeOf(addUpload(file(MAX_PDF_BYTES + 1, 'application/pdf'), 'pdf'))).toBe(
      'too-large',
    );
  });

  it('rejects a non-PDF file for the résumé slot with unsupported', async () => {
    expect(await codeOf(addUpload(file(10, 'application/msword'), 'pdf'))).toBe('unsupported');
  });

  it('rejects SVG and HEIC images with unsupported', async () => {
    expect(
      await codeOf(addUpload(file(10, 'image/svg+xml'), 'image', { downscale: passThrough })),
    ).toBe('unsupported');
    expect(
      await codeOf(addUpload(file(10, 'image/heic'), 'image', { downscale: passThrough })),
    ).toBe('unsupported');
  });

  it('maps an undecodable image to unsupported', async () => {
    const failing: UploadDeps['downscale'] = async () => {
      throw new UploadError('unsupported', 'cannot decode');
    };
    expect(await codeOf(addUpload(file(10, 'image/jpeg'), 'image', { downscale: failing }))).toBe(
      'unsupported',
    );
  });

  it('rejects when the total would exceed 20 MB', async () => {
    await addUpload(file(MAX_PDF_BYTES, 'application/pdf'), 'pdf');
    await addUpload(file(MAX_PDF_BYTES, 'application/pdf'), 'pdf');
    await addUpload(file(MAX_PDF_BYTES, 'application/pdf'), 'pdf');
    await addUpload(file(MAX_PDF_BYTES - 100, 'application/pdf'), 'pdf');
    expect(await totalAssetBytes()).toBeLessThanOrEqual(MAX_TOTAL_BYTES);
    expect(await codeOf(addUpload(file(1000, 'application/pdf'), 'pdf'))).toBe('too-large');
  });

  it('maps QuotaExceededError to quota', async () => {
    const put: UploadDeps['put'] = async () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    expect(await codeOf(addUpload(file(10, 'application/pdf'), 'pdf', { put }))).toBe('quota');
  });

  it('maps an IndexedDB open failure to storage-unavailable', async () => {
    const put: UploadDeps['put'] = async () => {
      throw new DOMException('blocked', 'InvalidStateError');
    };
    expect(await codeOf(addUpload(file(10, 'application/pdf'), 'pdf', { put }))).toBe(
      'storage-unavailable',
    );
  });
});
