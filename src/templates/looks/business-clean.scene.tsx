import { CubeGrid } from '../scenes/CubeGrid';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <CubeGrid {...props} variant="stack" />;
}
