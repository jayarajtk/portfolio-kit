import { useFrame } from '@react-three/fiber';
import type { SceneProps } from '../types';
import { useEcgLines } from './useEcgLines';

export function EcgLine({ accent, quality }: SceneProps) {
  const { lines, tick } = useEcgLines(accent, quality === 'low' ? 220 : 480);
  useFrame((state) => tick(state.clock.elapsedTime));

  return (
    <group position={[0, -1.9, -1]}>
      {lines.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
    </group>
  );
}
