import { Molecule } from '../scenes/Molecule';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <Molecule {...props} variant="cluster" />;
}
