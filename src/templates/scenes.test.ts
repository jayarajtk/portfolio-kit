import { describe, expect, it } from 'vitest';
import { TEMPLATE_IDS } from '../content/schema';
import { getTemplate } from './registry';

describe('look scenes', () => {
  it.each(TEMPLATE_IDS)('%s loads its own 3D scene component', async (id) => {
    const scene = (await getTemplate(id).loadScene()).default;
    expect(typeof scene).toBe('function');
    expect(scene.name).not.toBe('PlaceholderScene');
  });
});
