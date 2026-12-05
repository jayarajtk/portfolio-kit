import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, Quaternion, Vector3, type Group } from 'three';
import type { SceneProps } from '../types';
import { Lights } from './Lights';
import { seededRandom } from './random';

interface MoleculeProps extends SceneProps {
  /** "chain": atoms in a gently curving line. "cluster": a compact 3D cluster. */
  variant: 'chain' | 'cluster';
}

interface Bond {
  position: Vector3;
  quaternion: Quaternion;
  length: number;
}

function atomsFor(variant: MoleculeProps['variant']): Vector3[] {
  if (variant === 'chain') {
    return Array.from(
      { length: 7 },
      (_, i) => new Vector3((i - 3) * 0.9, Math.sin(i * 1.1) * 0.6, Math.cos(i * 0.9) * 0.5),
    );
  }
  const rand = seededRandom(5);
  const atoms = [new Vector3()];
  while (atoms.length < 12) {
    const from = atoms[Math.floor(rand() * atoms.length)] ?? new Vector3();
    const dir = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    atoms.push(from.clone().add(dir.multiplyScalar(0.9)));
  }
  return atoms;
}

function bondsFor(atoms: Vector3[], variant: MoleculeProps['variant']): Bond[] {
  const pairs: Array<[Vector3, Vector3]> = [];
  atoms.forEach((atom, i) => {
    if (i === 0) return;
    const previous = atoms[i - 1] as Vector3;
    const nearest =
      variant === 'chain'
        ? previous
        : atoms
            .slice(0, i)
            .reduce((best, other) =>
              other.distanceTo(atom) < best.distanceTo(atom) ? other : best,
            );
    pairs.push([nearest, atom]);
  });
  const up = new Vector3(0, 1, 0);
  return pairs.map(([a, b]) => {
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new Quaternion().setFromUnitVectors(up, direction.clone().normalize()),
      length: direction.length(),
    };
  });
}

export function Molecule({ accent, variant }: MoleculeProps) {
  const group = useRef<Group>(null);
  const atoms = useMemo(() => atomsFor(variant), [variant]);
  const bonds = useMemo(() => bondsFor(atoms, variant), [atoms, variant]);
  const light = useMemo(() => new Color(accent).offsetHSL(0, 0, 0.2).getStyle(), [accent]);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.2;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.25;
  });

  return (
    <group position={variant === 'chain' ? [3.4, 1.9, -2.5] : [3, 0, 0]}>
      <Lights accent={accent} />
      <group ref={group}>
        {atoms.map((atom, i) => (
          <mesh key={`a${i}`} position={atom}>
            <sphereGeometry args={[i % 3 === 0 ? 0.32 : 0.24, 24, 24]} />
            <meshStandardMaterial color={i % 3 === 0 ? accent : light} roughness={0.3} />
          </mesh>
        ))}
        {bonds.map((bond, i) => (
          <mesh key={`b${i}`} position={bond.position} quaternion={bond.quaternion}>
            <cylinderGeometry args={[0.05, 0.05, bond.length, 8]} />
            <meshStandardMaterial color={light} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
