import { describe, expect, it } from 'vitest';
import { fullContentFixture } from './fixtures';
import { NEWER_VERSION_MESSAGE, parseContent } from './migrate';

describe('parseContent', () => {
  it('returns the content for a valid document', () => {
    const result = parseContent(fullContentFixture());
    expect(result.ok).toBe(true);
  });

  it('returns readable path errors', () => {
    const doc = fullContentFixture() as unknown as { profile: Record<string, unknown> };
    delete doc.profile.name;
    const result = parseContent(doc);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join('\n')).toContain('profile.name');
  });

  it('rejects a newer schemaVersion with the newer-version message', () => {
    const result = parseContent({ ...fullContentFixture(), schemaVersion: 99 });
    expect(result).toEqual({ ok: false, errors: [NEWER_VERSION_MESSAGE] });
  });

  it('rejects input that is not an object', () => {
    expect(parseContent('nope').ok).toBe(false);
    expect(parseContent(null).ok).toBe(false);
  });
});
