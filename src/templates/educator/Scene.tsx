import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import type { SceneProps } from '../types';

/** Evenly spread points on a sphere (Fibonacci lattice). */
function spherePoints(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions[i * 3] = Math.cos(theta) * r * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(theta) * r * radius;
  }
  return positions;
}

export default function EducatorScene({ accent, mode, quality }: SceneProps) {
  const group = useRef<Group>(null);
  const positions = useMemo(() => spherePoints(quality === 'low' ? 750 : 1500, 2.4), [quality]);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.08;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.15;
  });

  return (
    <group ref={group} position={[3, 0, 0]} rotation={[0.3, 0, 0.2]}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={accent}
          size={0.045}
          sizeAttenuation
          transparent
          opacity={mode === 'dark' ? 0.9 : 0.75}
        />
      </points>
      <mesh>
        <sphereGeometry args={[2.38, 24, 16]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.08} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[3.1, 0.008, 8, 128]} />
        <meshBasicMaterial color={accent} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}
