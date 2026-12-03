import { describe, expect, it } from 'vitest';
import { contentSchema, SECTION_TYPES } from './schema';
import { createEmptySection, createId } from './sections';
import { fullContentFixture } from './fixtures';

describe('sections', () => {
  it('createId returns 12 lowercase alphanumerics and differs between calls', () => {
    const a = createId();
    expect(a).toMatch(/^[a-z0-9]{12}$/);
    expect(createId()).not.toBe(a);
  });

  it.each(SECTION_TYPES)('createEmptySection(%s) produces a schema-valid section', (type) => {
    const doc = { ...fullContentFixture(), sections: [createEmptySection(type)] };
    expect(contentSchema.safeParse(doc).success).toBe(true);
  });
});
