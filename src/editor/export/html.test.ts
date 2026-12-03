import { describe, expect, it } from 'vitest';
import { fullContentFixture } from '../../content/fixtures';
import { injectIntoHtml } from './html';

const BUILT_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Portfolio</title>
    <meta name="description" content="" />
    <meta property="og:title" content="Portfolio" />
    <meta property="og:description" content="" />
    <script type="module" crossorigin src="../assets/site-1.js"></script>
    <link rel="modulepreload" crossorigin href="../assets/shared-1.js">
    <link rel="stylesheet" crossorigin href="../assets/site-1.css">
  </head>
  <body><div id="root"></div></body>
</html>`;

function inject(name: string, description = 'A description') {
  const content = fullContentFixture();
  content.profile.name = name;
  return injectIntoHtml(BUILT_HTML, {
    content,
    media: { photo0001: 'media/photo0001.webp' },
    title: name,
    description,
  });
}

function extractBlock(html: string, id: string): string {
  const match = new RegExp(`<script type="application/json" id="${id}">([\\s\\S]*?)</script>`).exec(
    html,
  );
  if (!match?.[1]) throw new Error(`block ${id} missing`);
  return match[1];
}

describe('injectIntoHtml', () => {
  it('escapes script-breaking sequences', () => {
    const evil = '</script><script>alert(1)</script><!--';
    const html = inject(evil);
    const json = extractBlock(html, 'portfolio-content');
    expect(json).not.toMatch(/<\/script|<!--/i);
    expect(JSON.parse(json).profile.name).toBe(evil);
    expect(html.match(/<script[^>]*>alert/g)).toBeNull();
  });

  it('round-trips the media map', () => {
    expect(JSON.parse(extractBlock(inject('A'), 'portfolio-media'))).toEqual({
      photo0001: 'media/photo0001.webp',
    });
  });

  it('escapes the title and description attributes', () => {
    const html = inject('Tom & "Jerry" <b>', 'Says "hi" & <waves>');
    expect(html).toContain('<title>Tom &amp; &quot;Jerry&quot; &lt;b&gt;</title>');
    expect(html).toContain(
      '<meta name="description" content="Says &quot;hi&quot; &amp; &lt;waves&gt;" />',
    );
    expect(html).toContain(
      '<meta property="og:title" content="Tom &amp; &quot;Jerry&quot; &lt;b&gt;" />',
    );
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html.match(/og:title/g)).toHaveLength(1);
  });

  it('rewrites ../assets/ to ./assets/', () => {
    const html = inject('A');
    expect(html).not.toContain('../assets/');
    expect(html).toContain('src="./assets/site-1.js"');
    expect(html).toContain('href="./assets/site-1.css"');
  });
});
