export const MAX_IMAGE_EDGE = 1600;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

/** Raster formats every modern browser can decode. SVG is excluded: it can carry scripts. */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];
