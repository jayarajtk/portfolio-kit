import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { fullContentFixture } from '../content/fixtures';
import { PREVIEW_UPDATE } from '../shared/messages';
import {
  makeAssetResolver,
  readInlineContent,
  readInlineMedia,
  usePreviewContent,
} from './contentSource';

function addJsonBlock(id: string, value: unknown) {
  const script = document.createElement('script');
  script.type = 'application/json';
  script.id = id;
  script.textContent = JSON.stringify(value);
  document.head.append(script);
}

afterEach(() => {
  document.head.innerHTML = '';
});

describe('inline content', () => {
  it('readInlineContent parses the JSON block', () => {
    addJsonBlock('portfolio-content', fullContentFixture());
    const result = readInlineContent(document);
    expect(result?.ok).toBe(true);
  });

  it('readInlineContent returns null when absent', () => {
    expect(readInlineContent(document)).toBeNull();
  });

  it('readInlineContent reports invalid JSON as an error result', () => {
    const script = document.createElement('script');
    script.type = 'application/json';
    script.id = 'portfolio-content';
    script.textContent = '{nope';
    document.head.append(script);
    expect(readInlineContent(document)?.ok).toBe(false);
  });

  it('readInlineMedia returns the map, or {} when missing', () => {
    expect(readInlineMedia(document)).toEqual({});
    addJsonBlock('portfolio-media', { abcd1234: 'media/abcd1234.webp' });
    expect(readInlineMedia(document)).toEqual({ abcd1234: 'media/abcd1234.webp' });
  });
});

describe('makeAssetResolver', () => {
  it('maps asset refs and passes through undefined for unknown ids', () => {
    const resolve = makeAssetResolver({ abcd1234: 'media/abcd1234.webp' });
    expect(resolve('asset:abcd1234')).toBe('media/abcd1234.webp');
    expect(resolve('asset:zzzz9999')).toBeUndefined();
    expect(resolve(undefined)).toBeUndefined();
    expect(resolve('https://evil.example/x.png')).toBeUndefined();
  });
});

describe('usePreviewContent', () => {
  const message = { type: PREVIEW_UPDATE, content: fullContentFixture(), assetUrls: {} };

  it('accepts updates from the expected origin', () => {
    const { result } = renderHook(() => usePreviewContent('http://editor.test'));
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', { data: message, origin: 'http://editor.test' }),
      );
    });
    expect(result.current?.content.profile.name).toBe('Alex Rivera');
  });

  it('ignores messages from other origins', () => {
    const { result } = renderHook(() => usePreviewContent('http://editor.test'));
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', { data: message, origin: 'http://evil.test' }),
      );
    });
    expect(result.current).toBeNull();
  });

  it('ignores messages with invalid content', () => {
    const { result } = renderHook(() => usePreviewContent('http://editor.test'));
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { ...message, content: { bogus: true } },
          origin: 'http://editor.test',
        }),
      );
    });
    expect(result.current).toBeNull();
  });
});
