import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { MathUtils } from 'three';
import type { SceneProps } from '../types';

const SHAPES = ['icosahedron', 'torus', 'octahedron'] as const;

interface Shape {
  kind: (typeof SHAPES)[number];
  position: [number, number, number];
  scale: number;
  speed: number;
}

/** Seeded so the layout is stable between renders and page loads. */
function makeShapes(count: number): Shape[] {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    kind: SHAPES[i % SHAPES.length] ?? 'icosahedron',
    position: [rand() * 9 - 1.5, rand() * 7 - 3.5, rand() * -6 + 1],
    scale: 0.25 + rand() * 0.6,
    speed: 0.15 + rand() * 0.5,
  }));
}

export default function DeveloperScene({ accent, mode, quality }: SceneProps) {
  const group = useRef<Group>(null);
  const shapes = useMemo(() => makeShapes(quality === 'low' ? 12 : 24), [quality]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y = MathUtils.lerp(g.rotation.y, state.pointer.x * 0.35, 0.04);
    g.rotation.x = MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.2, 0.04);
    g.children.forEach((child, i) => {
      const speed = shapes[i]?.speed ?? 0.3;
      child.rotation.x += delta * speed;
      child.rotation.y += delta * speed * 0.7;
      child.position.y += Math.sin(state.clock.elapsedTime * speed + i) * delta * 0.15;
    });
  });

  return (
    <group ref={group}>
      {shapes.map((shape, i) => (
        <mesh key={i} position={shape.position} scale={shape.scale}>
          {shape.kind === 'icosahedron' && <icosahedronGeometry args={[1, 0]} />}
          {shape.kind === 'torus' && <torusGeometry args={[0.8, 0.28, 8, 24]} />}
          {shape.kind === 'octahedron' && <octahedronGeometry args={[1, 0]} />}
          <meshBasicMaterial
            color={accent}
            wireframe
            transparent
            opacity={mode === 'dark' ? 0.55 : 0.4}
          />
        </mesh>
      ))}
    </group>
  );
}
