import { describe, expect, it } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('handles accents, spaces and punctuation', () => {
    expect(slugify('  Dr. José Ñúñez  ')).toBe('dr-jose-nunez');
  });

  it('falls back to portfolio for empty or symbol-only input', () => {
    expect(slugify('')).toBe('portfolio');
    expect(slugify('★★★')).toBe('portfolio');
  });

  it('caps the length at 48 characters', () => {
    expect(slugify('a'.repeat(80))).toHaveLength(48);
  });
});
