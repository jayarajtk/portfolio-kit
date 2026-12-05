import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';
import { seededRandom } from './random';

interface CubeGridProps extends SceneProps {
  /** "wave": cube heights ripple like a waveform. "stack": still, isometric stacks of blocks. */
  variant: 'wave' | 'stack';
}

const dummy = new Object3D();

export function CubeGrid({ accent, mode, quality, variant }: CubeGridProps) {
  const mesh = useRef<InstancedMesh>(null);
  const size = variant === 'stack' ? 4 : quality === 'low' ? 8 : 16;
  const spacing = variant === 'stack' ? 0.9 : 0.42;
  const heights = useMemo(() => {
    const rand = seededRandom(11);
    return Array.from({ length: size * size }, () => 1 + Math.floor(rand() * 4));
  }, [size]);

  useLayoutEffect(() => {
    const instances = mesh.current;
    if (!instances) return;
    const base = new Color(accent);
    heights.forEach((height, i) => {
      const x = (i % size) - (size - 1) / 2;
      const z = Math.floor(i / size) - (size - 1) / 2;
      if (variant === 'stack') {
        dummy.position.set(x * spacing, (height * spacing) / 2, z * spacing);
        dummy.scale.set(spacing * 0.92, height * spacing, spacing * 0.92);
      } else {
        dummy.position.set(x * spacing, 0, z * spacing);
        dummy.scale.set(spacing * 0.8, 0.1, spacing * 0.8);
      }
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
      instances.setColorAt(i, base.clone().offsetHSL(0, 0, (height - 2.5) * 0.06));
    });
    instances.instanceMatrix.needsUpdate = true;
    if (instances.instanceColor) instances.instanceColor.needsUpdate = true;
  }, [accent, heights, size, spacing, variant]);

  useFrame((state) => {
    const instances = mesh.current;
    if (!instances) return;
    const t = state.clock.elapsedTime;
    if (variant === 'stack') {
      instances.rotation.y = Math.sin(t * 0.15) * 0.25;
      return;
    }
    for (let i = 0; i < size * size; i++) {
      const x = (i % size) - (size - 1) / 2;
      const z = Math.floor(i / size) - (size - 1) / 2;
      const height = 0.15 + (Math.sin(Math.hypot(x, z) * 0.7 - t * 2) + 1) * 0.6;
      dummy.position.set(x * spacing, height / 2, z * spacing);
      dummy.scale.set(spacing * 0.8, height, spacing * 0.8);
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
    }
    instances.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      position={variant === 'stack' ? [3.2, -1.6, -1] : [3, -1.4, 0]}
      rotation={[0.55, -0.7, 0]}
      scale={variant === 'stack' ? 0.62 : 1}
    >
      <Lights accent={accent} />
      <instancedMesh ref={mesh} args={[undefined, undefined, size * size]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          roughness={0.35}
          emissive={variant === 'wave' ? accent : '#000000'}
          emissiveIntensity={mode === 'dark' && variant === 'wave' ? 0.35 : 0}
        />
      </instancedMesh>
    </group>
  );
}
