import { isSafeUrl } from '../content/schema';

/** Splits plain text on blank lines; single line breaks inside a paragraph are kept. */
export function toParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** True when the URL is non-empty and uses an allowed scheme (defence in depth over the schema). */
export function isLinkable(url: string | undefined): url is string {
  return Boolean(url?.trim()) && isSafeUrl(url ?? '');
}

export function isExternal(url: string): boolean {
  return /^https?:/i.test(url.trim());
}
