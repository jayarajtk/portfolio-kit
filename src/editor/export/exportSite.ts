import JSZip from 'jszip';
import { collectAssetIds } from '../../content/assetRef';
import { parseContent } from '../../content/migrate';
import type { Content } from '../../content/schema';
import { getAsset } from '../assets/db';
import { injectIntoHtml } from './html';
import { collectEntryFiles, type ViteManifest } from './manifest';
import { EXPORT_README } from './readme';
import { slugify } from './slugify';

export interface ExportDeps {
  fetchText(path: string): Promise<string>;
  fetchBlob(path: string): Promise<Blob>;
  getAsset(id: string): Promise<Blob | undefined>;
}

export type ExportResult =
  { ok: true; blob: Blob; fileName: string } | { ok: false; errors: string[] };

export const SITE_ENTRY = 'site/index.html';
/** Must match build.manifest in vite.config.ts. Kept out of hidden folders, which some hosts skip. */
export const MANIFEST_PATH = 'build-manifest.json';
export const DEV_SERVER_MESSAGE =
  'Download works on the published editor. Run "npm run build && npm run preview" locally.';

const EXTENSIONS: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
};

function mediaPath(id: string, type: string): string {
  return `media/${id}.${EXTENSIONS[type] ?? 'bin'}`;
}

function pageTitle(content: Content): string {
  const { name, headline } = content.profile;
  if (name && headline) return `${name} — ${headline}`;
  return name || 'Portfolio';
}

function pageDescription(content: Content): string {
  const intro = content.sections.find((s) => s.visible && s.type === 'text' && s.body.trim());
  const text = intro?.type === 'text' ? intro.body : content.profile.headline;
  return text.replace(/\s+/g, ' ').trim().slice(0, 160);
}

async function loadManifest(deps: ExportDeps): Promise<ViteManifest | null> {
  try {
    const parsed: unknown = JSON.parse(await deps.fetchText(MANIFEST_PATH));
    return typeof parsed === 'object' && parsed !== null && SITE_ENTRY in parsed
      ? (parsed as ViteManifest)
      : null;
  } catch {
    // The dev server answers unknown paths with the editor HTML, which is not JSON.
    return null;
  }
}

/** Builds the downloadable site: built site files + inlined content + uploaded media. */
export async function buildSiteZip(input: Content, deps: ExportDeps): Promise<ExportResult> {
  const parsed = parseContent(input);
  if (!parsed.ok) return { ok: false, errors: parsed.errors };
  const content = parsed.content;

  const manifest = await loadManifest(deps);
  if (!manifest) return { ok: false, errors: [DEV_SERVER_MESSAGE] };

  const zip = new JSZip();
  const media: Record<string, string> = {};
  for (const id of collectAssetIds(content)) {
    const blob = await deps.getAsset(id);
    if (!blob) {
      return {
        ok: false,
        errors: [`A file used on your site is missing: ${id}. Re-upload it.`],
      };
    }
    media[id] = mediaPath(id, blob.type);
    zip.file(media[id], new Uint8Array(await blob.arrayBuffer()));
  }

  for (const file of collectEntryFiles(manifest, SITE_ENTRY)) {
    zip.file(file, new Uint8Array(await (await deps.fetchBlob(file)).arrayBuffer()));
  }

  const html = injectIntoHtml(await deps.fetchText(SITE_ENTRY), {
    content,
    media,
    title: pageTitle(content),
    description: pageDescription(content),
  });
  zip.file('index.html', html);
  zip.file('content.json', JSON.stringify(content, null, 2));
  zip.file('README.txt', EXPORT_README);

  // JSZip's 'arraybuffer' output works the same in browsers and in jsdom tests.
  const bytes = await zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
  return {
    ok: true,
    blob: new Blob([bytes], { type: 'application/zip' }),
    fileName: `${slugify(content.profile.name)}-portfolio.zip`,
  };
}

async function fetchOk(path: string): Promise<Response> {
  const response = await fetch(new URL(path, document.baseURI));
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response;
}

const browserDeps: ExportDeps = {
  fetchText: async (path) => (await fetchOk(path)).text(),
  fetchBlob: async (path) => (await fetchOk(path)).blob(),
  getAsset,
};

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Builds the zip from the deployed editor's own files and starts the download. */
export async function exportSite(content: Content): Promise<ExportResult> {
  const result = await buildSiteZip(content, browserDeps);
  if (result.ok) downloadBlob(result.blob, result.fileName);
  return result;
}
