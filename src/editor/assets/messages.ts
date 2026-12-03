import type { UploadErrorCode } from './errors';

export const UPLOAD_ERROR_MESSAGES: Record<UploadErrorCode, string> = {
  'too-large':
    'That file is too big. PDFs can be up to 5 MB, and all your uploads together up to 20 MB.',
  unsupported:
    'That file type isn’t supported. Use JPEG, PNG, WebP, GIF or AVIF for images, and PDF for a résumé.',
  quota: 'Your browser is out of storage space. Remove some uploads and try again.',
  'storage-unavailable':
    'This browser won’t let Portfolio Kit save files (private browsing can do this). Your text still saves; try a regular window for uploads.',
};
