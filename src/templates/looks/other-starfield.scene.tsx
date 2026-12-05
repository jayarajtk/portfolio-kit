import { ParticleField } from '../scenes/ParticleField';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <ParticleField {...props} count={2000} size={0.035} motion="forward" />;
}
