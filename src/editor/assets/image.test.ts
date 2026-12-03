import { afterEach, describe, expect, it, vi } from 'vitest';
import { UploadError } from './errors';
import { downscaleImage } from './image';

interface FakeCanvas {
  width: number;
  height: number;
}

function stubImage(
  width: number,
  height: number,
  encodes: string[] = ['image/webp', 'image/jpeg'],
) {
  const drawn: FakeCanvas[] = [];
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => ({ width, height, close: () => undefined })),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    drawn.push(this);
    return { drawImage: () => undefined } as unknown as CanvasRenderingContext2D;
  } as unknown as HTMLCanvasElement['getContext']);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
    this: HTMLCanvasElement,
    callback: BlobCallback,
    type?: string,
  ) {
    const supported = type && encodes.includes(type) ? type : 'image/png';
    callback(new Blob(['encoded'], { type: supported }));
  });
  return drawn;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const photo = (type = 'image/jpeg') => new Blob(['original-bytes'], { type });

describe('downscaleImage', () => {
  it('shrinks a 6000×4000 photo so its longest edge is 1600 px', async () => {
    const drawn = stubImage(6000, 4000);
    const result = await downscaleImage(photo());
    expect(drawn[0]).toMatchObject({ width: 1600, height: 1067 });
    expect(result.type).toBe('image/webp');
  });

  it('re-encodes small photos too, so camera metadata such as GPS is not published', async () => {
    const drawn = stubImage(800, 600);
    const original = photo();
    const result = await downscaleImage(original);
    expect(result).not.toBe(original);
    expect(drawn[0]).toMatchObject({ width: 800, height: 600 });
  });

  it('keeps small GIFs as they are so animation survives', async () => {
    stubImage(200, 200);
    const original = photo('image/gif');
    expect(await downscaleImage(original)).toBe(original);
  });

  it('falls back to JPEG when the browser cannot encode WebP', async () => {
    stubImage(3000, 2000, ['image/jpeg']);
    expect((await downscaleImage(photo())).type).toBe('image/jpeg');
  });

  it('reports images the browser cannot decode as unsupported', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => {
        throw new DOMException('bad', 'InvalidStateError');
      }),
    );
    await expect(downscaleImage(photo('image/avif'))).rejects.toMatchObject({
      constructor: UploadError,
      code: 'unsupported',
    });
  });
});
