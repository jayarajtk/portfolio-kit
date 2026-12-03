import { describe, expect, it } from 'vitest';
import { contrastRatio, meetsAA } from './contrast';

describe('contrast', () => {
  it('contrastRatio of black on white is 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('contrastRatio is symmetric and 1 for identical colours', () => {
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 5);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5);
  });

  it('meetsAA fails for #ffff00 on white and passes for #1d4ed8 on white', () => {
    expect(meetsAA('#ffff00', '#ffffff')).toBe(false);
    expect(meetsAA('#1d4ed8', '#ffffff')).toBe(true);
  });
});
