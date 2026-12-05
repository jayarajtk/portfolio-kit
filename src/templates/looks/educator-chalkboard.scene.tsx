import { Rings } from '../scenes/Rings';
import type { SceneProps } from '../types';

export default function Scene(props: SceneProps) {
  return <Rings {...props} variant="orbit" />;
}
