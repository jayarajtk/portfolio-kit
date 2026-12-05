import { ParticleField } from '../scenes/ParticleField';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <ParticleField {...props} count={400} size={0.07} motion="float" />;
}
