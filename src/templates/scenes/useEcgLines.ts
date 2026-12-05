import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial } from 'three';

const WIDTH = 14;
const PERIOD = 3.5;

/** One heartbeat: a small P wave, a sharp QRS spike, then a T wave, on a flat baseline. */
function heartbeat(phase: number): number {
  const bump = (centre: number, width: number, height: number) =>
    height * Math.exp(-(((phase - centre) / width) ** 2));
  return (
    bump(0.18, 0.04, 0.25) +
    bump(0.38, 0.012, -0.35) +
    bump(0.42, 0.015, 1.9) +
    bump(0.46, 0.012, -0.5) +
    bump(0.7, 0.06, 0.45)
  );
}

/** The three stacked heartbeat lines and a `tick(time)` that moves the trace along. */
export function useEcgLines(accent: string, count: number) {
  const lines = useMemo(
    () =>
      [0, 0.02, -0.02].map((offset, i) => {
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
        const line = new Line(
          geometry,
          new LineBasicMaterial({ color: accent, transparent: true, opacity: i === 0 ? 1 : 0.5 }),
        );
        line.position.y = offset;
        return line;
      }),
    [accent, count],
  );

  // three.js objects passed to <primitive> are not freed by react-three-fiber, so free them here.
  useEffect(
    () => () => {
      for (const line of lines) {
        line.geometry.dispose();
        (line.material as LineBasicMaterial).dispose();
      }
    },
    [lines],
  );

  function tick(t: number) {
    for (const line of lines) {
      const positions = line.geometry.getAttribute('position') as BufferAttribute;
      for (let i = 0; i < count; i++) {
        const x = (i / (count - 1) - 0.5) * WIDTH;
        const phase = ((((x - t * 2.2) / PERIOD) % 1) + 1) % 1;
        positions.setXYZ(i, x, heartbeat(phase), 0);
      }
      positions.needsUpdate = true;
    }
  }

  return { lines, tick };
}
