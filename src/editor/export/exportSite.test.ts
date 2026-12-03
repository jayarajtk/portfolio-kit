import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { fullContentFixture } from '../../content/fixtures';
import type { Content } from '../../content/schema';
import { buildSiteZip, DEV_SERVER_MESSAGE, MANIFEST_PATH, type ExportDeps } from './exportSite';
import type { ViteManifest } from './manifest';

const manifest: ViteManifest = {
  'site/index.html': { file: 'assets/site-1.js', dynamicImports: ['hero'], css: ['assets/s.css'] },
  hero: { file: 'assets/hero-1.js' },
};

const SITE_HTML =
  '<html><head><title>Portfolio</title><script type="module" src="../assets/site-1.js"></script></head><body></body></html>';

const ASSETS: Record<string, Blob> = {
  photo0001: new Blob(['p'], { type: 'image/webp' }),
  resume001: new Blob(['r'], { type: 'application/pdf' }),
  card00001: new Blob(['c'], { type: 'image/jpeg' }),
  gallery01: new Blob(['g'], { type: 'image/png' }),
};

function deps(overrides: Partial<ExportDeps> = {}): ExportDeps {
  return {
    fetchText: async (path) => {
      if (path === MANIFEST_PATH) return JSON.stringify(manifest);
      if (path === 'site/index.html') return SITE_HTML;
      throw new Error(`unexpected ${path}`);
    },
    fetchBlob: async (path) => new Blob([`file:${path}`]),
    getAsset: async (id) => ASSETS[id],
    ...overrides,
  };
}

async function unzip(blob: Blob) {
  return JSZip.loadAsync(new Uint8Array(await blob.arrayBuffer()));
}

describe('MANIFEST_PATH', () => {
  it('is not inside a hidden folder, which some static hosts refuse to publish', () => {
    expect(MANIFEST_PATH.split('/').some((part) => part.startsWith('.'))).toBe(false);
  });
});

describe('buildSiteZip', () => {
  it('produces index.html, content.json, README.txt, entry files and media', async () => {
    const result = await buildSiteZip(fullContentFixture(), deps());
    if (!result.ok) throw new Error(result.errors.join('\n'));
    expect(result.fileName).toBe('alex-rivera-portfolio.zip');
    const zip = await unzip(result.blob);
    expect(
      Object.keys(zip.files)
        .filter((f) => !zip.files[f]?.dir)
        .sort(),
    ).toEqual(
      [
        'README.txt',
        'assets/hero-1.js',
        'assets/s.css',
        'assets/site-1.js',
        'content.json',
        'index.html',
        'media/card00001.jpg',
        'media/gallery01.png',
        'media/photo0001.webp',
        'media/resume001.pdf',
      ].sort(),
    );
    const html = await zip.file('index.html')?.async('string');
    expect(html).toContain('id="portfolio-content"');
    expect(html).toContain('"photo0001":"media/photo0001.webp"');
    expect(html).toContain('<title>Alex Rivera — Full-stack engineer</title>');
    const saved = JSON.parse((await zip.file('content.json')?.async('string')) ?? '{}');
    expect(saved).toEqual(fullContentFixture());
    expect(await zip.file('assets/site-1.js')?.async('string')).toBe('file:assets/site-1.js');
  });

  it('reports a missing asset', async () => {
    const result = await buildSiteZip(
      fullContentFixture(),
      deps({ getAsset: async () => undefined }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toMatch(/missing.*Re-upload/);
  });

  it('rejects invalid content with schema errors', async () => {
    const content = fullContentFixture();
    content.profile.links = [{ label: 'x', url: 'javascript:alert(1)' }];
    const result = await buildSiteZip(content as Content, deps());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toMatch(/profile\.links\.0\.url/);
  });

  it('reports the dev-server message when the manifest is missing or not JSON', async () => {
    const htmlInstead = deps({ fetchText: async () => '<!doctype html><html></html>' });
    expect(await buildSiteZip(fullContentFixture(), htmlInstead)).toEqual({
      ok: false,
      errors: [DEV_SERVER_MESSAGE],
    });
  });

  it('uses the first visible text section as the description', async () => {
    const result = await buildSiteZip(fullContentFixture(), deps());
    if (!result.ok) throw new Error('export failed');
    const html = (await (await unzip(result.blob)).file('index.html')?.async('string')) ?? '';
    expect(html).toContain('<meta name="description" content="Hello. Second." />');
  });
});
