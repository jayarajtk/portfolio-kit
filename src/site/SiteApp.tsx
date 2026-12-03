import { useEffect } from 'react';
import type { Content } from '../content/schema';
import {
  makeAssetResolver,
  readInlineContent,
  readInlineMedia,
  usePreviewContent,
  type AssetResolver,
} from './contentSource';
import { Hero3D } from './hero3d/Hero3D';
import { Site } from './Site';

function useDocumentTitle(content: Content | undefined) {
  useEffect(() => {
    if (content?.profile.name) document.title = content.profile.name;
  }, [content?.profile.name]);
}

function SiteRoot({ content, resolveAsset }: { content: Content; resolveAsset: AssetResolver }) {
  useDocumentTitle(content);
  return (
    <Site
      content={content}
      resolveAsset={resolveAsset}
      heroSlot={<Hero3D templateId={content.template} theme={content.theme} />}
    />
  );
}

export function PreviewApp() {
  const preview = usePreviewContent(window.location.origin);
  if (!preview) return null;
  return <SiteRoot content={preview.content} resolveAsset={makeAssetResolver(preview.assetUrls)} />;
}

export function PublishedApp() {
  const result = readInlineContent(document);
  if (!result?.ok) {
    return (
      <main style={{ fontFamily: 'system-ui', padding: '2rem', maxWidth: '40rem' }}>
        <h1>This portfolio could not be loaded</h1>
        <p>The page is missing its content. Download your site again from Portfolio Kit.</p>
      </main>
    );
  }
  return (
    <SiteRoot
      content={result.content}
      resolveAsset={makeAssetResolver(readInlineMedia(document))}
    />
  );
}
