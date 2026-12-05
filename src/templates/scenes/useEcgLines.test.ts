import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BufferAttribute } from 'three';
import { useEcgLines } from './useEcgLines';

function peak(result: { current: ReturnType<typeof useEcgLines> }): number {
  const positions = result.current.lines[0]?.geometry.getAttribute('position') as BufferAttribute;
  let max = 0;
  for (let i = 0; i < positions.count; i++) max = Math.max(max, positions.getY(i));
  return max;
}

describe('useEcgLines', () => {
  it('keeps drawing the heartbeat after the accent colour changes', () => {
    const { result, rerender } = renderHook(({ accent }) => useEcgLines(accent, 220), {
      initialProps: { accent: '#0e7490' },
    });
    result.current.tick(1);
    expect(peak(result)).toBeGreaterThan(1);
    rerender({ accent: '#be185d' });
    result.current.tick(1);
    expect(peak(result)).toBeGreaterThan(1);
  });

  it('frees the old lines when they are replaced or unmounted', () => {
    const { result, rerender, unmount } = renderHook(({ accent }) => useEcgLines(accent, 220), {
      initialProps: { accent: '#0e7490' },
    });
    const first = result.current.lines.map((line) => vi.spyOn(line.geometry, 'dispose'));
    rerender({ accent: '#be185d' });
    expect(first.every((spy) => spy.mock.calls.length === 1)).toBe(true);
    const second = result.current.lines.map((line) => vi.spyOn(line.geometry, 'dispose'));
    unmount();
    expect(second.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });
});
