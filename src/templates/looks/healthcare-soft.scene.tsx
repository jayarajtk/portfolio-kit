import { EcgLine } from '../scenes/EcgLine';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <EcgLine {...props} />;
}
