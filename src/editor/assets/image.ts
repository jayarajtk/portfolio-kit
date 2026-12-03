import { MAX_IMAGE_EDGE } from './limits';
import { UploadError } from './errors';

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
}

/**
 * Shrinks an image so its longest edge is at most `maxEdge` pixels, re-encoding as WebP
 * (JPEG where WebP encoding is unsupported). Images already within bounds are kept as-is.
 */
export async function downscaleImage(file: Blob, maxEdge = MAX_IMAGE_EDGE): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (error) {
    throw new UploadError('unsupported', 'This image could not be read.', { cause: error });
  }
  try {
    const scale = maxEdge / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new UploadError('unsupported', 'This browser cannot resize images.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const webp = await canvasToBlob(canvas, 'image/webp');
    if (webp?.type === 'image/webp') return webp;
    const jpeg = await canvasToBlob(canvas, 'image/jpeg');
    if (!jpeg) throw new UploadError('unsupported', 'This image could not be resized.');
    return jpeg;
  } finally {
    bitmap.close();
  }
}
