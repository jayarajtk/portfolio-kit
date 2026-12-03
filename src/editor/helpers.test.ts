import { describe, expect, it } from 'vitest';
import { normalizeUrl } from './fields/url';
import { formatSavedAt } from './savedTime';

describe('normalizeUrl', () => {
  it('adds https:// to bare domains', () => {
    expect(normalizeUrl('linkedin.com/in/me')).toBe('https://linkedin.com/in/me');
  });

  it('leaves URLs with a scheme, empty input and non-domains alone', () => {
    expect(normalizeUrl('mailto:a@b.co')).toBe('mailto:a@b.co');
    expect(normalizeUrl('  ')).toBe('');
    expect(normalizeUrl('hello')).toBe('hello');
  });
});

describe('formatSavedAt', () => {
  const now = 1_700_000_000_000;
  it('describes recent and older saves', () => {
    expect(formatSavedAt(null, now)).toBe('Not edited yet');
    expect(formatSavedAt(now - 10_000, now)).toBe('Saved just now');
    expect(formatSavedAt(now - 5 * 60_000, now)).toMatch(/^Saved .*5.*min/);
  });
});
