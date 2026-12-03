import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import type { SceneProps } from '../types';

interface Helix {
  strandA: Float32Array;
  strandB: Float32Array;
  rungs: Float32Array;
}

/** Two strands twisting around the X axis, with rungs joining them every few steps. */
function makeHelix(steps: number, length: number, radius: number, turns: number): Helix {
  const strandA = new Float32Array(steps * 3);
  const strandB = new Float32Array(steps * 3);
  const rungList: number[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const angle = t * Math.PI * 2 * turns;
    const x = (t - 0.5) * length;
    const a = [x, Math.cos(angle) * radius, Math.sin(angle) * radius];
    const b = [x, Math.cos(angle + Math.PI) * radius, Math.sin(angle + Math.PI) * radius];
    strandA.set(a, i * 3);
    strandB.set(b, i * 3);
    if (i % 6 === 0) rungList.push(...a, ...b);
  }
  return { strandA, strandB, rungs: new Float32Array(rungList) };
}

export default function HealthcareScene({ accent, mode, quality }: SceneProps) {
  const group = useRef<Group>(null);
  const helix = useMemo(() => makeHelix(quality === 'low' ? 180 : 360, 16, 1.1, 5), [quality]);
  const pointSize = quality === 'low' ? 0.09 : 0.07;

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.x += delta * 0.35;
  });

  return (
    <group rotation={[0, 0, -0.35]} position={[0, -0.2, -2]}>
      <group ref={group}>
        {[helix.strandA, helix.strandB].map((strand, i) => (
          <points key={i}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[strand, 3]} />
            </bufferGeometry>
            <pointsMaterial color={accent} size={pointSize} transparent opacity={0.9} />
          </points>
        ))}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[helix.rungs, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={accent} transparent opacity={mode === 'dark' ? 0.45 : 0.3} />
        </lineSegments>
      </group>
    </group>
  );
}
