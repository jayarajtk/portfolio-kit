import { afterEach, describe, expect, it, vi } from 'vitest';
import { chooseHeroMode, detectWebGL, qualityFor } from './heroMode';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('chooseHeroMode', () => {
  it('returns fallback when reduced motion is on', () => {
    expect(chooseHeroMode({ reducedMotion: true, webgl: true })).toBe('fallback');
  });

  it('returns fallback without WebGL', () => {
    expect(chooseHeroMode({ reducedMotion: false, webgl: false })).toBe('fallback');
  });

  it('returns scene otherwise', () => {
    expect(chooseHeroMode({ reducedMotion: false, webgl: true })).toBe('scene');
  });
});

describe('qualityFor', () => {
  it('returns low below 768 and high from 768', () => {
    expect(qualityFor(767)).toBe('low');
    expect(qualityFor(768)).toBe('high');
  });
});

describe('detectWebGL', () => {
  it('returns false when no context can be created', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(detectWebGL()).toBe(false);
  });

  it('returns false when getContext throws', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(detectWebGL()).toBe(false);
  });
});
