import type { Content } from '../../content/schema';
import { CONTENT_BLOCK_ID, MEDIA_BLOCK_ID } from '../../site/contentSource';

export interface InjectData {
  content: Content;
  media: Record<string, string>;
  title: string;
  description: string;
}

/** JSON that is safe inside a <script> element: nothing in it can close the tag or open a comment. */
export function toScriptSafeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const META_TO_REPLACE =
  /\s*<meta\s+(?:name="description"|property="og:(?:title|description)")[^>]*>/g;

/** Turns the built site HTML into a person's published page. */
export function injectIntoHtml(html: string, data: InjectData): string {
  const title = escapeHtml(data.title);
  const description = escapeHtml(data.description);
  const head = [
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<script type="application/json" id="${CONTENT_BLOCK_ID}">${toScriptSafeJson(data.content)}</script>`,
    `<script type="application/json" id="${MEDIA_BLOCK_ID}">${toScriptSafeJson(data.media)}</script>`,
  ].join('\n    ');

  return html
    .replace(META_TO_REPLACE, '')
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace('</head>', () => `    ${head}\n  </head>`)
    .replace(/(["'])\.\.\/assets\//g, '$1./assets/');
}
