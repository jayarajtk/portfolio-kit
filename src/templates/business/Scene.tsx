import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Color, type Group, type Mesh } from 'three';
import type { SceneProps } from '../types';

const HEIGHTS = [1.2, 1.8, 1.5, 2.4, 2.1, 3.0, 2.7, 3.6];
const GROW_SECONDS = 1.2;
const STAGGER_SECONDS = 0.15;

function easeOutCubic(t: number): number {
  return 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;
}

export default function BusinessScene({ accent, mode }: SceneProps) {
  const group = useRef<Group>(null);
  const bars = useRef<Array<Mesh | null>>([]);
  const base = new Color(accent);
  const gridColor = mode === 'dark' ? '#334155' : '#cbd5e1';

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) group.current.rotation.y += delta * 0.12;
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const target = HEIGHTS[i] ?? 1;
      const grown = easeOutCubic((t - i * STAGGER_SECONDS) / GROW_SECONDS);
      const idle = grown >= 1 ? Math.sin(t * 0.8 + i) * 0.06 : 0;
      const height = Math.max(target * grown + idle, 0.001);
      bar.scale.y = height;
      bar.position.y = height / 2;
    });
  });

  return (
    <group position={[3.2, -1.8, -1]} rotation={[0.35, -0.6, 0]} scale={0.8}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={2} />
      <group ref={group}>
        <gridHelper args={[6, 12, gridColor, gridColor]} />
        {HEIGHTS.map((_, i) => {
          const x = (i % 4) * 1.1 - 1.65;
          const z = Math.floor(i / 4) * 1.3 - 0.65;
          const color = base.clone().offsetHSL(0, 0, (i / HEIGHTS.length) * 0.25 - 0.1);
          return (
            <mesh
              key={i}
              ref={(mesh) => {
                bars.current[i] = mesh;
              }}
              position={[x, 0, z]}
              scale={[1, 0.001, 1]}
            >
              <boxGeometry args={[0.7, 1, 0.7]} />
              <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
