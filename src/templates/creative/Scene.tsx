import { Float, MeshDistortMaterial } from '@react-three/drei';
import type { SceneProps } from '../types';

export default function CreativeScene({ accent, quality }: SceneProps) {
  const detail = quality === 'low' ? 32 : 64;
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} />
      <pointLight position={[-5, -3, 2]} intensity={40} color={accent} />
      <Float speed={1.4} rotationIntensity={0.8} floatIntensity={1.2}>
        <mesh scale={2}>
          <icosahedronGeometry args={[1, detail]} />
          <MeshDistortMaterial
            color={accent}
            distort={0.42}
            speed={1.8}
            roughness={0.15}
            metalness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </Float>
    </>
  );
}
