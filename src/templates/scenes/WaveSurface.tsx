import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { BufferAttribute, Mesh } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';

export function WaveSurface({ accent, quality }: SceneProps) {
  const mesh = useRef<Mesh>(null);
  const segments = quality === 'low' ? [32, 24] : [72, 48];

  useFrame((state) => {
    const surface = mesh.current;
    if (!surface) return;
    const t = state.clock.elapsedTime;
    const positions = surface.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      positions.setZ(i, Math.sin(x * 0.6 + t) * 0.45 + Math.cos(y * 0.8 + t * 0.7) * 0.35);
    }
    positions.needsUpdate = true;
    surface.geometry.computeVertexNormals();
  });

  return (
    <>
      <Lights accent={accent} />
      <mesh ref={mesh} position={[0, -2.6, -2]} rotation={[-1.15, 0, 0]}>
        <planeGeometry args={[16, 9, segments[0], segments[1]]} />
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.25} flatShading />
      </mesh>
    </>
  );
}
