import { vi } from 'vitest';

/** Makes `detectWebGL()` succeed in jsdom, which has no WebGL. */
export function stubWebGLAvailable() {
  const fakeContext = {} as unknown as WebGLRenderingContext;
  return vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation((() => fakeContext) as unknown as HTMLCanvasElement['getContext']);
}
