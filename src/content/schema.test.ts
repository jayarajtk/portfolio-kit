import { describe, expect, it } from 'vitest';
import { fullContentFixture } from './fixtures';
import { contentSchema, safeUrlSchema } from './schema';

describe('contentSchema', () => {
  it('accepts a full valid document', () => {
    expect(contentSchema.safeParse(fullContentFixture()).success).toBe(true);
  });

  it('rejects an unknown section type', () => {
    const doc = fullContentFixture() as unknown as { sections: Array<Record<string, unknown>> };
    doc.sections.push({ id: 'x1', type: 'video', title: 'Video', visible: true });
    expect(contentSchema.safeParse(doc).success).toBe(false);
  });

  it('rejects an unknown template id', () => {
    expect(
      contentSchema.safeParse({ ...fullContentFixture(), template: 'other-holograms' }).success,
    ).toBe(false);
  });

  it('rejects a malformed accent color', () => {
    const doc = fullContentFixture();
    expect(
      contentSchema.safeParse({ ...doc, theme: { ...doc.theme, accent: 'red' } }).success,
    ).toBe(false);
  });

  it('rejects a link with a javascript: URL', () => {
    const doc = fullContentFixture();
    doc.profile.links = [{ label: 'Bad', url: 'javascript:alert(1)' }];
    expect(contentSchema.safeParse(doc).success).toBe(false);
  });
});

describe('safeUrlSchema', () => {
  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,hi', 'vbscript:x'])(
    'rejects %s',
    (url) => {
      expect(safeUrlSchema.safeParse(url).success).toBe(false);
    },
  );

  it.each(['https://example.com', 'http://example.com', 'mailto:a@b.co', 'tel:+15550100', ''])(
    'accepts %s',
    (url) => {
      expect(safeUrlSchema.safeParse(url).success).toBe(true);
    },
  );
});
