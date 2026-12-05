import { Float } from '@react-three/drei';
import { useMemo } from 'react';
import { Color } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';
import { seededRandom } from './random';

export function Frames({ accent, quality }: SceneProps) {
  const frames = useMemo(() => {
    const rand = seededRandom(3);
    const base = new Color(accent);
    return Array.from({ length: quality === 'low' ? 3 : 6 }, (_, i) => ({
      position: [1.6 + rand() * 4, rand() * 4.4 - 2.2, -rand() * 3] as [number, number, number],
      rotation: [(rand() - 0.5) * 0.4, -0.5 + (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.2] as [
        number,
        number,
        number,
      ],
      size: [1.3 + rand() * 0.6, 0.9 + rand() * 0.5] as [number, number],
      art: base
        .clone()
        .offsetHSL((i % 3) * 0.06, 0, (i % 2) * 0.15 - 0.05)
        .getStyle(),
    }));
  }, [accent, quality]);

  return (
    <>
      <Lights accent={accent} />
      {frames.map((frame, i) => (
        <Float key={i} speed={1 + i * 0.15} rotationIntensity={0.25} floatIntensity={0.6}>
          <group position={frame.position} rotation={frame.rotation}>
            <mesh>
              <boxGeometry args={[frame.size[0] + 0.16, frame.size[1] + 0.16, 0.06]} />
              <meshStandardMaterial color="#f5f5f4" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={frame.size} />
              <meshStandardMaterial color={frame.art} roughness={0.8} />
            </mesh>
          </group>
        </Float>
      ))}
    </>
  );
}
