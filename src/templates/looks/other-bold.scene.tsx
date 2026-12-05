import { WaveSurface } from '../scenes/WaveSurface';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <WaveSurface {...props} />;
}
