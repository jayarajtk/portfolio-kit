import { contrastRatio } from '../shared/color';

export { contrastRatio };

/** WCAG AA for normal-size text. */
export function meetsAA(fg: string, bg: string): boolean {
  return contrastRatio(fg, bg) >= 4.5;
}
