export type HeroMode = 'scene' | 'fallback';

export function chooseHeroMode(env: { reducedMotion: boolean; webgl: boolean }): HeroMode {
  return env.reducedMotion || !env.webgl ? 'fallback' : 'scene';
}

export function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

export function qualityFor(width: number): 'low' | 'high' {
  return width < 768 ? 'low' : 'high';
}
