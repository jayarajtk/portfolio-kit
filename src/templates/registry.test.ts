import { describe, expect, it } from 'vitest';
import { collectAssetIds } from '../content/assetRef';
import { parseContent } from '../content/migrate';
import { TEMPLATE_IDS } from '../content/schema';
import { contrastRatio } from '../shared/color';
import { paletteFor } from '../site/themeVars';
import { fullContentFixture } from '../content/fixtures';
import { GROUP_LABELS, TEMPLATE_GROUPS } from './groups';
import { getTemplate, looksInGroup, TEMPLATES } from './registry';
import { sampleFor } from './samples';

describe('template registry', () => {
  it('has exactly one look per template id', () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...TEMPLATE_IDS].sort());
  });

  it('there are three looks in every group, existing look first', () => {
    expect(TEMPLATE_GROUPS.map((g) => looksInGroup(g).length)).toEqual([3, 3, 3, 3, 3, 3]);
    expect(TEMPLATE_GROUPS.slice(0, 5).map((g) => looksInGroup(g)[0]?.id)).toEqual([
      'developer',
      'educator',
      'healthcare',
      'creative',
      'business',
    ]);
    expect(GROUP_LABELS.other).toBe('Other');
  });

  it.each(TEMPLATE_GROUPS)("looks in the %s group share the group's sample", (group) => {
    for (const look of looksInGroup(group)) {
      const { template, theme, ...rest } = look.starterContent;
      expect(template).toBe(look.id);
      expect(theme).toEqual(look.defaultTheme);
      expect(rest).toEqual(sampleFor(group));
    }
  });

  it.each([
    ['developer', 'Wireframe'],
    ['educator', 'Globe'],
    ['healthcare', 'Helix'],
    ['creative', 'Blob'],
    ['business', 'Bars'],
  ] as const)('old template id %s still parses and keeps its look (%s)', (id, label) => {
    expect(parseContent({ ...fullContentFixture(), template: id }).ok).toBe(true);
    expect(getTemplate(id).label).toBe(label);
    expect(getTemplate(id).group).toBe(id);
  });

  it('uses a neutral fictional sample for the Other group', () => {
    expect(sampleFor('other').profile.name).toBe('Riley Morgan');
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
    expect(contrastRatio(accent, paletteFor(id, mode).bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(TEMPLATE_IDS)('%s body and muted text are readable on its background', (id) => {
    const palette = paletteFor(id, getTemplate(id).defaultTheme.mode);
    expect(contrastRatio(palette.fg, palette.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette.muted, palette.bg)).toBeGreaterThanOrEqual(4.5);
  });
});
