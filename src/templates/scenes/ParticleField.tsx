import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { BufferAttribute, Points } from 'three';
import type { SceneProps } from '../types';
import { seededRandom } from './random';

interface ParticleFieldProps extends SceneProps {
  /** Number of particles at high quality; low quality uses half. */
  count: number;
  size: number;
  /** "float": dots bob gently in place. "forward": stars stream toward the viewer. */
  motion: 'float' | 'forward';
}

const DEPTH = 20;

export function ParticleField({ accent, mode, quality, count, size, motion }: ParticleFieldProps) {
  const points = useRef<Points>(null);
  const total = quality === 'low' ? Math.floor(count / 2) : count;
  const positions = useMemo(() => {
    const rand = seededRandom(9);
    const array = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      array[i * 3] = (rand() - 0.5) * 16;
      array[i * 3 + 1] = (rand() - 0.5) * 10;
      array[i * 3 + 2] = motion === 'forward' ? -rand() * DEPTH : (rand() - 0.5) * 4;
    }
    return array;
  }, [total, motion]);

  useFrame((state, delta) => {
    const cloud = points.current;
    if (!cloud) return;
    if (motion === 'float') {
      cloud.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.2;
      cloud.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
      return;
    }
    const attribute = cloud.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < total; i++) {
      let z = attribute.getZ(i) + delta * 1.2;
      if (z > 6) z -= DEPTH + 6;
      attribute.setZ(i, z);
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={accent}
        size={size}
        sizeAttenuation
        transparent
        opacity={mode === 'dark' ? 0.9 : 0.55}
        depthWrite={false}
      />
    </points>
  );
}
