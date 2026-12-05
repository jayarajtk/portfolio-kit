import type { Content } from '../../content/schema';

/** Sample content shared by every look in a group; the look adds its own id and theme. */
export type GroupSample = Omit<Content, 'template' | 'theme'>;
