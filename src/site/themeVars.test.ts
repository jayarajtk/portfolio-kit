import { describe, expect, it } from 'vitest';
import { paletteFor, PALETTES, themeToCssVars } from './themeVars';

describe('look palettes', () => {
  it("paletteFor applies the look's override for its mode", () => {
    expect(paletteFor('educator-chalkboard', 'dark').bg).toBe('#1f3a2e');
    expect(paletteFor('educator-chalkboard', 'dark').border).toBe('#3b5f4f');
  });

  it('paletteFor falls back to the base palette for the other mode', () => {
    expect(paletteFor('educator-chalkboard', 'light')).toEqual(PALETTES.light);
  });

  it('paletteFor fills colours a look does not override from the base palette', () => {
    expect(paletteFor('educator-classic', 'light')).toEqual({ ...PALETTES.light, bg: '#fbf8f1' });
  });

  it('themeToCssVars uses the given palette', () => {
    const palette = paletteFor('other-starfield', 'dark');
    const vars = themeToCssVars({ accent: '#93c5fd', mode: 'dark' }, palette) as Record<
      string,
      string
    >;
    expect(vars['--bg']).toBe('#03040a');
    expect(vars['--surface']).toBe('#0b0d18');
  });
});
