import type { Content } from '../content/schema';

export const PREVIEW_UPDATE = 'portfolio-kit:update';
export const PREVIEW_READY = 'portfolio-kit:ready';

/** Sent by the editor to the preview iframe. `assetUrls` maps asset ids to object URLs. */
export interface PreviewUpdateMessage {
  type: typeof PREVIEW_UPDATE;
  content: Content;
  assetUrls: Record<string, string>;
}

export interface PreviewReadyMessage {
  type: typeof PREVIEW_READY;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Shape check only; the receiver still validates `content` with parseContent. */
export function isPreviewUpdateMessage(data: unknown): data is PreviewUpdateMessage {
  return (
    isRecord(data) &&
    data.type === PREVIEW_UPDATE &&
    isRecord(data.content) &&
    isRecord(data.assetUrls)
  );
}

export function isPreviewReadyMessage(data: unknown): data is PreviewReadyMessage {
  return isRecord(data) && data.type === PREVIEW_READY;
}
