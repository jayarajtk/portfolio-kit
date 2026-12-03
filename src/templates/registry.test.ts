import { describe, expect, it } from 'vitest';
import { collectAssetIds } from '../content/assetRef';
import { parseContent } from '../content/migrate';
import { TEMPLATE_IDS } from '../content/schema';
import { contrastRatio } from '../shared/color';
import { PALETTES } from '../site/themeVars';
import { getTemplate, TEMPLATES } from './registry';

describe('template registry', () => {
  it('template ids are unique and match TEMPLATE_IDS in order', () => {
    expect(TEMPLATES.map((t) => t.id)).toEqual([...TEMPLATE_IDS]);
  });

  it.each(TEMPLATE_IDS)('%s starterContent passes parseContent', (id) => {
    const result = parseContent(getTemplate(id).starterContent);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    expect(result.ok).toBe(true);
  });

  it.each(TEMPLATE_IDS)('%s starterContent.template equals its definition id', (id) => {
    expect(getTemplate(id).starterContent.template).toBe(id);
  });

  it.each(TEMPLATE_IDS)('%s starterContent uses its default theme', (id) => {
    const template = getTemplate(id);
    expect(template.starterContent.theme).toEqual(template.defaultTheme);
  });

  it.each(TEMPLATE_IDS)('%s starter content contains no asset refs', (id) => {
    expect(collectAssetIds(getTemplate(id).starterContent)).toEqual([]);
  });

  it.each(TEMPLATE_IDS)('%s starter section ids are unique', (id) => {
    const ids = getTemplate(id).starterContent.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(TEMPLATE_IDS)('%s default accent is readable on its background (WCAG AA)', (id) => {
    const { accent, mode } = getTemplate(id).defaultTheme;
    expect(contrastRatio(accent, PALETTES[mode].bg)).toBeGreaterThanOrEqual(4.5);
  });
});
