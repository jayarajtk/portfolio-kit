import JSZip from 'jszip';
import { assetIdOf, isAssetRef } from '../../content/assetRef';
import { parseContent } from '../../content/migrate';
import { ASSET_ID_PATTERN, type Content } from '../../content/schema';

export type ImportResult =
  | {
      ok: true;
      content: Content;
      assets: Array<{ id: string; blob: Blob }>;
      /** Files the content referred to that were not in the zip; their references were removed. */
      missingAssets: string[];
    }
  | { ok: false; error: string };

const MIME_BY_EXTENSION: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  avif: 'image/avif',
  pdf: 'application/pdf',
};

const NOT_JSON = "The file isn't valid JSON.";
const NO_CONTENT = "This zip doesn't contain a Portfolio Kit site (content.json is missing).";
const NOT_SUPPORTED = 'Choose a zip downloaded from Portfolio Kit, or its content.json file.';

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false };
  }
}

function validate(text: string): { ok: true; content: Content } | { ok: false; error: string } {
  const json = parseJson(text);
  if (!json.ok) return { ok: false, error: NOT_JSON };
  const parsed = parseContent(json.value);
  return parsed.ok ? parsed : { ok: false, error: parsed.errors.join('\n') };
}

/** Removes references to files that are not available, so the site never shows broken images. */
function dropMissing(
  content: Content,
  available: Set<string>,
): { content: Content; missing: string[] } {
  const missing = new Set<string>();
  const keep = (ref: string | undefined) => {
    if (!isAssetRef(ref)) return undefined;
    if (available.has(assetIdOf(ref))) return ref;
    missing.add(assetIdOf(ref));
    return undefined;
  };
  const sections = content.sections.map((section) => {
    if (section.type === 'cards') {
      return {
        ...section,
        items: section.items.map((item) => ({ ...item, image: keep(item.image) })),
      };
    }
    if (section.type === 'gallery') {
      return { ...section, items: section.items.filter((item) => keep(item.image)) };
    }
    return section;
  });
  return {
    content: {
      ...content,
      profile: {
        ...content.profile,
        photo: keep(content.profile.photo),
        resume: keep(content.profile.resume),
      },
      sections,
    },
    missing: [...missing],
  };
}

async function readZip(file: File): Promise<ImportResult> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(new Uint8Array(await file.arrayBuffer()));
  } catch {
    return { ok: false, error: NOT_SUPPORTED };
  }
  const contentFile = zip.file('content.json');
  if (!contentFile) return { ok: false, error: NO_CONTENT };
  const validated = validate(await contentFile.async('string'));
  if (!validated.ok) return validated;

  const assets: Array<{ id: string; blob: Blob }> = [];
  for (const entry of zip.file(/^media\/[^/]+$/)) {
    const match = /^media\/([^/.]+)\.([a-z0-9]+)$/.exec(entry.name);
    const id = match?.[1];
    const type = match?.[2] ? MIME_BY_EXTENSION[match[2]] : undefined;
    if (!id || !type || !ASSET_ID_PATTERN.test(id)) continue;
    assets.push({ id, blob: new Blob([await entry.async('arraybuffer')], { type }) });
  }
  const { content, missing } = dropMissing(validated.content, new Set(assets.map((a) => a.id)));
  return { ok: true, content, assets, missingAssets: missing };
}

/** Reads a previously downloaded site (zip) or a bare content.json. Never touches editor state. */
export async function readImportFile(file: File): Promise<ImportResult> {
  const looksLikeJson =
    file.name.toLowerCase().endsWith('.json') || file.type === 'application/json';
  if (!looksLikeJson) return readZip(file);
  const validated = validate(await file.text());
  if (!validated.ok) return validated;
  const { content, missing } = dropMissing(validated.content, new Set());
  return { ok: true, content, assets: [], missingAssets: missing };
}
