import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';

export function TorusKnot({ accent, quality }: SceneProps) {
  const mesh = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * 0.12;
    mesh.current.rotation.y += delta * 0.18;
  });
  return (
    <>
      <Lights accent={accent} />
      <mesh ref={mesh} position={[3.2, 0, 0]}>
        <torusKnotGeometry
          args={[1.3, 0.38, quality === 'low' ? 120 : 240, quality === 'low' ? 16 : 32]}
        />
        <meshStandardMaterial color={accent} roughness={0.25} metalness={0.35} />
      </mesh>
    </>
  );
}
