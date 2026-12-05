import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { AdditiveBlending, type Group } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';

interface RingsProps extends SceneProps {
  /** "orbit": matte rings around a core, like an atom. "neon": glowing stacked rings. */
  variant: 'orbit' | 'neon';
}

const ORBITS: Array<[number, number, number]> = [
  [1.2, 0.3, 0],
  [-0.4, 1.1, 0.6],
  [0.2, -0.6, 1.3],
];

export function Rings({ accent, quality, variant }: RingsProps) {
  const group = useRef<Group>(null);
  const segments = quality === 'low' ? 64 : 128;
  useFrame((_, delta) => {
    group.current?.children.forEach((child, i) => {
      child.rotation.z += delta * (0.2 + i * 0.12);
      child.rotation.x += delta * 0.05 * (i % 2 === 0 ? 1 : -1);
    });
  });

  if (variant === 'neon') {
    return (
      <group ref={group} position={[0, 0, -2.5]}>
        {[2.4, 1.9, 1.4, 0.9].map((radius, i) => (
          <mesh key={radius} rotation={[1.1 + i * 0.15, i * 0.4, 0]}>
            <torusGeometry args={[radius, 0.04, 12, segments]} />
            <meshBasicMaterial
              color={accent}
              transparent
              opacity={0.85 - i * 0.12}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group position={[3, 0, 0]}>
      <Lights accent={accent} />
      <mesh>
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color={accent} roughness={0.9} />
      </mesh>
      <group ref={group}>
        {ORBITS.map((rotation, i) => (
          <group key={i} rotation={rotation}>
            <mesh>
              <torusGeometry args={[1.6 + i * 0.35, 0.025, 8, segments]} />
              <meshStandardMaterial color={accent} roughness={1} />
            </mesh>
            <mesh position={[1.6 + i * 0.35, 0, 0]}>
              <sphereGeometry args={[0.12, 16, 16]} />
              <meshStandardMaterial color={accent} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
