import { beforeEach, describe, expect, it } from 'vitest';
import { contentSchema } from '../content/schema';
import { getTemplate } from '../templates/registry';
import { BACKUP_KEY, createEditorStore, STORAGE_KEY } from './store';

beforeEach(() => {
  localStorage.clear();
});

describe('editor store', () => {
  it('starts with the developer starter content', () => {
    const store = createEditorStore();
    expect(store.getState().content).toEqual(getTemplate('developer').starterContent);
  });

  it('does not report a restore failure on a first visit with nothing saved', () => {
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(createEditorStore().getState().restoreFailed).toBe(false);
    expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
  });

  it('switchTemplate on untouched sample content loads the chosen template sample', () => {
    const store = createEditorStore();
    store.getState().switchTemplate('healthcare');
    expect(store.getState().content).toEqual(getTemplate('healthcare').starterContent);
    store.getState().switchTemplate('creative');
    expect(store.getState().content).toEqual(getTemplate('creative').starterContent);
  });

  it('switchTemplate keeps content and applies the default theme when not customized', () => {
    const store = createEditorStore();
    store.getState().setProfile({ name: 'Kim Lee' });
    store.getState().switchTemplate('healthcare');
    const { content } = store.getState();
    expect(content.template).toBe('healthcare');
    expect(content.profile.name).toBe('Kim Lee');
    expect(content.theme).toEqual(getTemplate('healthcare').defaultTheme);
  });

  it('switchTemplate keeps a customized theme', () => {
    const store = createEditorStore();
    store.getState().setTheme({ accent: '#123456' });
    store.getState().switchTemplate('business');
    expect(store.getState().content.theme.accent).toBe('#123456');
  });

  it("picking a look applies the look's light/dark mode and keeps a customised accent", () => {
    const store = createEditorStore();
    store.getState().setProfile({ name: 'Kim Lee' });
    store.getState().setTheme({ accent: '#123456' });
    store.getState().switchTemplate('educator-classic');
    expect(store.getState().content.theme).toEqual({ accent: '#123456', mode: 'light' });
    store.getState().switchTemplate('educator-chalkboard');
    expect(store.getState().content.theme).toEqual({ accent: '#123456', mode: 'dark' });
    expect(store.getState().content.profile.name).toBe('Kim Lee');
  });

  it('loadSample replaces content and resets themeCustomized', () => {
    const store = createEditorStore();
    store.getState().setTheme({ accent: '#123456' });
    store.getState().loadSample('creative');
    expect(store.getState().content).toEqual(getTemplate('creative').starterContent);
    expect(store.getState().themeCustomized).toBe(false);
  });

  it('moveSection reorders and is a no-op at the edges', () => {
    const store = createEditorStore();
    const ids = () => store.getState().content.sections.map((s) => s.id);
    const [first, second] = ids();
    store.getState().moveSection(second as string, -1);
    expect(ids().slice(0, 2)).toEqual([second, first]);
    const before = ids();
    store.getState().moveSection(before[0] as string, -1);
    store.getState().moveSection(before[before.length - 1] as string, 1);
    expect(ids()).toEqual(before);
  });

  it('toggleSection flips visible', () => {
    const store = createEditorStore();
    const id = store.getState().content.sections[0]?.id as string;
    store.getState().toggleSection(id);
    expect(store.getState().content.sections[0]?.visible).toBe(false);
  });

  it('addSection appends a schema-valid section and removeSection deletes it', () => {
    const store = createEditorStore();
    store.getState().addSection('gallery');
    const { content } = store.getState();
    expect(content.sections.at(-1)?.type).toBe('gallery');
    expect(contentSchema.safeParse(content).success).toBe(true);
    store.getState().removeSection(content.sections.at(-1)?.id as string);
    expect(store.getState().content.sections.some((s) => s.type === 'gallery')).toBe(false);
  });

  it('updateSection replaces the matching section', () => {
    const store = createEditorStore();
    const section = store.getState().content.sections[0];
    if (section?.type !== 'text') throw new Error('expected text section first');
    store.getState().updateSection(section.id, { ...section, body: 'Changed' });
    expect(store.getState().content.sections[0]).toMatchObject({ body: 'Changed' });
  });

  it('persists content and restores it in a new store', () => {
    const store = createEditorStore();
    store.getState().setProfile({ name: 'Persisted Name' });
    expect(store.getState().lastSavedAt).not.toBeNull();
    const restored = createEditorStore();
    expect(restored.getState().content.profile.name).toBe('Persisted Name');
  });

  it('rehydrate with corrupted storage falls back to starter content', () => {
    localStorage.setItem(STORAGE_KEY, '{bad');
    const store = createEditorStore();
    expect(store.getState().content).toEqual(getTemplate('developer').starterContent);
  });

  it('rehydrate with schema-invalid content falls back to starter content', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { content: { schemaVersion: 1, bogus: true } }, version: 0 }),
    );
    const store = createEditorStore();
    expect(store.getState().content).toEqual(getTemplate('developer').starterContent);
  });

  it('rejects an edit that would make the content invalid, so a reload keeps the work', () => {
    const store = createEditorStore();
    store.getState().setProfile({ name: 'My Real Name' });
    store.getState().setProfile({ links: [{ label: 'Site', url: 'mysite' }] });
    const section = store.getState().content.sections[0];
    if (section?.type !== 'text') throw new Error('expected text section first');
    store.getState().updateSection(section.id, { ...section, body: 'x'.repeat(10_001) });
    expect(store.getState().content.profile.links).not.toContainEqual({
      label: 'Site',
      url: 'mysite',
    });
    const restored = createEditorStore();
    expect(restored.getState().content.profile.name).toBe('My Real Name');
    expect(restored.getState().restoreFailed).toBe(false);
  });

  it('backs up unreadable saved work instead of discarding it', () => {
    const saved = JSON.stringify({
      state: { content: { schemaVersion: 1, bogus: true } },
      version: 0,
    });
    localStorage.setItem(STORAGE_KEY, saved);
    const store = createEditorStore();
    expect(store.getState().restoreFailed).toBe(true);
    expect(localStorage.getItem(BACKUP_KEY)).toContain('bogus');
    store.getState().setProfile({ name: 'New' });
    createEditorStore();
    expect(localStorage.getItem(BACKUP_KEY)).toContain('bogus');
  });
});
