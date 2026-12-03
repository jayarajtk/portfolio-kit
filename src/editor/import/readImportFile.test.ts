import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { fullContentFixture } from '../../content/fixtures';
import { NEWER_VERSION_MESSAGE } from '../../content/migrate';
import { buildSiteZip, MANIFEST_PATH } from '../export/exportSite';
import { readImportFile } from './readImportFile';

const ASSETS: Record<string, Blob> = {
  photo0001: new Blob(['photo'], { type: 'image/webp' }),
  resume001: new Blob(['resume'], { type: 'application/pdf' }),
  card00001: new Blob(['card'], { type: 'image/jpeg' }),
  gallery01: new Blob(['gallery'], { type: 'image/png' }),
};

async function exportedZip(): Promise<File> {
  const result = await buildSiteZip(fullContentFixture(), {
    fetchText: async (path) =>
      path === MANIFEST_PATH
        ? JSON.stringify({ 'site/index.html': { file: 'assets/site.js' } })
        : '<html><head><title>x</title></head></html>',
    fetchBlob: async () => new Blob(['js']),
    getAsset: async (id) => ASSETS[id],
  });
  if (!result.ok) throw new Error(result.errors.join());
  return new File([await result.blob.arrayBuffer()], result.fileName, { type: 'application/zip' });
}

async function zipFile(files: Record<string, string | Blob>): Promise<File> {
  const zip = new JSZip();
  for (const [name, text] of Object.entries(files)) zip.file(name, text);
  return new File([await zip.generateAsync({ type: 'arraybuffer' })], 'site.zip', {
    type: 'application/zip',
  });
}

describe('readImportFile', () => {
  it('imports a zip produced by buildSiteZip round-trip', async () => {
    const result = await readImportFile(await exportedZip());
    if (!result.ok) throw new Error(result.error);
    expect(result.content).toEqual(fullContentFixture());
    expect(result.missingAssets).toEqual([]);
    const byId = Object.fromEntries(result.assets.map((a) => [a.id, a.blob]));
    expect(Object.keys(byId).sort()).toEqual(Object.keys(ASSETS).sort());
    expect(byId.resume001?.type).toBe('application/pdf');
    expect(await byId.photo0001?.text()).toBe('photo');
  });

  it('imports a bare content.json', async () => {
    const file = new File([JSON.stringify(fullContentFixture())], 'content.json', {
      type: 'application/json',
    });
    const result = await readImportFile(file);
    expect(result.ok && result.content.profile.name).toBe('Alex Rivera');
  });

  it('rejects a zip without content.json', async () => {
    const result = await readImportFile(await zipFile({ 'hello.txt': 'hi' }));
    expect(result).toEqual({
      ok: false,
      error: "This zip doesn't contain a Portfolio Kit site (content.json is missing).",
    });
  });

  it('rejects a file that is neither zip nor JSON', async () => {
    const result = await readImportFile(
      new File(['random bytes'], 'photo.png', { type: 'image/png' }),
    );
    expect(result.ok).toBe(false);
  });

  it('rejects malformed JSON', async () => {
    const result = await readImportFile(new File(['{nope'], 'content.json'));
    expect(result).toEqual({ ok: false, error: "The file isn't valid JSON." });
  });

  it('rejects a newer schemaVersion with the newer-version message', async () => {
    const newer = JSON.stringify({ ...fullContentFixture(), schemaVersion: 2 });
    const result = await readImportFile(await zipFile({ 'content.json': newer }));
    expect(result).toEqual({ ok: false, error: NEWER_VERSION_MESSAGE });
  });

  it('drops refs to assets missing from the zip', async () => {
    const result = await readImportFile(
      await zipFile({ 'content.json': JSON.stringify(fullContentFixture()) }),
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.content.profile.photo).toBeUndefined();
    expect(result.content.profile.resume).toBeUndefined();
    const gallery = result.content.sections.find((s) => s.type === 'gallery');
    expect(gallery?.type === 'gallery' && gallery.items).toEqual([]);
    expect(result.missingAssets.sort()).toEqual(Object.keys(ASSETS).sort());
  });

  it('imports a site that was unzipped and zipped again inside a folder', async () => {
    const result = await readImportFile(
      await zipFile({
        '__MACOSX/jane-portfolio/._content.json': 'junk',
        'jane-portfolio/index.html': '<html></html>',
        'jane-portfolio/content.json': JSON.stringify(fullContentFixture()),
        'jane-portfolio/media/photo0001.webp': new Blob(['photo'], { type: 'image/webp' }),
      }),
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.content.profile.photo).toBe('asset:photo0001');
    expect(result.assets.map((a) => a.id)).toEqual(['photo0001']);
  });
});
