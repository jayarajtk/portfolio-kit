import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CatmullRomCurve3, TubeGeometry, Vector3, type Group, type Mesh } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';

const POINTS = [0.2, 0.6, 0.45, 1.1, 0.9, 1.6, 1.4, 2.3].map(
  (y, i) => new Vector3(i * 0.7 - 2.45, y, 0),
);
const GROW_SECONDS = 2;

export function LineRibbon({ accent, mode, quality }: SceneProps) {
  const ribbon = useRef<Mesh>(null);
  const group = useRef<Group>(null);
  const geometry = useMemo(
    () => new TubeGeometry(new CatmullRomCurve3(POINTS), quality === 'low' ? 80 : 200, 0.07, 12),
    [quality],
  );
  const indexCount = geometry.index?.count ?? 0;

  useFrame((state, delta) => {
    const progress = Math.min(state.clock.elapsedTime / GROW_SECONDS, 1);
    geometry.setDrawRange(0, Math.floor(indexCount * (1 - (1 - progress) ** 3)));
    if (group.current) group.current.rotation.y += delta * 0.08;
  });

  return (
    <group position={[3, -1.4, 0]} rotation={[0.25, -0.5, 0]}>
      <Lights accent={accent} />
      <group ref={group}>
        <gridHelper
          args={[
            6,
            12,
            mode === 'dark' ? '#334155' : '#cbd5e1',
            mode === 'dark' ? '#1e293b' : '#e2e8f0',
          ]}
        />
        <mesh ref={ribbon} geometry={geometry}>
          <meshStandardMaterial color={accent} metalness={0.6} roughness={0.25} />
        </mesh>
        {POINTS.map((point, i) => (
          <mesh key={i} position={point}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={accent} metalness={0.6} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
