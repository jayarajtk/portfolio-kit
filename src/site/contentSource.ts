import { useEffect, useState } from 'react';
import { assetIdOf, isAssetRef } from '../content/assetRef';
import { parseContent, type ParseResult } from '../content/migrate';
import type { Content } from '../content/schema';
import { isPreviewUpdateMessage, PREVIEW_READY } from '../shared/messages';

export const CONTENT_BLOCK_ID = 'portfolio-content';
export const MEDIA_BLOCK_ID = 'portfolio-media';

function readJsonBlock(
  doc: Document,
  id: string,
): { found: false } | { found: true; value: unknown } {
  const text = doc.getElementById(id)?.textContent;
  if (text == null) return { found: false };
  try {
    return { found: true, value: JSON.parse(text) as unknown };
  } catch {
    return { found: true, value: undefined };
  }
}

export function readInlineContent(doc: Document): ParseResult | null {
  const block = readJsonBlock(doc, CONTENT_BLOCK_ID);
  return block.found ? parseContent(block.value) : null;
}

export function readInlineMedia(doc: Document): Record<string, string> {
  const block = readJsonBlock(doc, MEDIA_BLOCK_ID);
  if (!block.found || typeof block.value !== 'object' || block.value === null) return {};
  return Object.fromEntries(
    Object.entries(block.value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}

export type AssetResolver = (ref: string | undefined) => string | undefined;

export function makeAssetResolver(map: Record<string, string>): AssetResolver {
  return (ref) => (isAssetRef(ref) ? map[assetIdOf(ref)] : undefined);
}

export interface PreviewState {
  content: Content;
  assetUrls: Record<string, string>;
}

/**
 * Preview mode: the editor (same origin, parent window) pushes content into this page.
 * Messages from any other origin are ignored.
 */
export function usePreviewContent(expectedOrigin: string): PreviewState | null {
  const [state, setState] = useState<PreviewState | null>(null);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== expectedOrigin || !isPreviewUpdateMessage(event.data)) return;
      const parsed = parseContent(event.data.content);
      if (parsed.ok) setState({ content: parsed.content, assetUrls: event.data.assetUrls });
    }
    window.addEventListener('message', onMessage);
    if (window.parent !== window)
      window.parent.postMessage({ type: PREVIEW_READY }, expectedOrigin);
    return () => window.removeEventListener('message', onMessage);
  }, [expectedOrigin]);

  return state;
}
