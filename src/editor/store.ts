import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { parseContent } from '../content/migrate';
import {
  contentSchema,
  type Content,
  type Profile,
  type Section,
  type SectionType,
  type TemplateId,
  type Theme,
} from '../content/schema';
import { createEmptySection } from '../content/sections';
import { getTemplate } from '../templates/registry';

export const STORAGE_KEY = 'portfolio-kit:content:v1';
/** Saved work the editor could not read is copied here instead of being thrown away. */
export const BACKUP_KEY = 'portfolio-kit:content:unreadable-backup';

export interface EditorState {
  content: Content;
  /** Editor-only: once the person picks their own colours, template switches keep them. */
  themeCustomized: boolean;
  lastSavedAt: number | null;
  /** True until the person edits anything: template picks then show that template's sample. */
  contentIsSample: boolean;
  /** True when saved work existed but could not be read; a copy is kept under BACKUP_KEY. */
  restoreFailed: boolean;
  setProfile(patch: Partial<Profile>): void;
  setTheme(patch: Partial<Theme>): void;
  switchTemplate(id: TemplateId): void;
  loadSample(id: TemplateId): void;
  addSection(type: SectionType): void;
  updateSection(id: string, section: Section): void;
  /** Applies `fn` to the latest version of a section; used when an async result (an upload) lands. */
  patchSection(id: string, fn: (section: Section) => Section): void;
  moveSection(id: string, dir: -1 | 1): void;
  toggleSection(id: string): void;
  removeSection(id: string): void;
  replaceContent(content: Content): void;
}

type Persisted = Pick<
  EditorState,
  'content' | 'themeCustomized' | 'lastSavedAt' | 'contentIsSample'
>;
type Stored = Partial<Persisted> & { unreadable?: true };

/**
 * localStorage adapter that validates what it reads. Anything unreadable (broken JSON, content that
 * fails the schema) is copied to BACKUP_KEY so it is never silently lost.
 */
const validatingStorage: PersistStorage<Stored> = {
  getItem: (name) => {
    const raw = localStorage.getItem(name);
    if (raw === null) return null;
    try {
      const value = JSON.parse(raw) as StorageValue<Stored>;
      const parsed = parseContent(value.state?.content);
      if (parsed.ok) return { ...value, state: { ...value.state, content: parsed.content } };
    } catch {
      // Falls through to the backup below.
    }
    localStorage.setItem(BACKUP_KEY, raw);
    return { state: { unreadable: true }, version: 0 };
  },
  setItem: (name, value) => localStorage.setItem(name, JSON.stringify(value)),
  removeItem: (name) => localStorage.removeItem(name),
};

function initialContent(): Content {
  return structuredClone(getTemplate('developer').starterContent);
}

function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const copy = [...items];
  const [item] = copy.splice(from, 1);
  if (item !== undefined) copy.splice(to, 0, item);
  return copy;
}

export function createEditorStore() {
  return create<EditorState>()(
    persist(
      (set, get) => {
        /**
         * Every edit goes through here. Edits that would make the content schema-invalid are
         * refused, so what gets saved can always be loaded again.
         */
        const edit = (fn: (state: EditorState) => Partial<EditorState>) => {
          const next = fn(get());
          if (next.content && !contentSchema.safeParse(next.content).success) {
            console.warn('Ignored an edit that would make the portfolio content invalid.');
            return;
          }
          set({ contentIsSample: false, ...next, lastSavedAt: Date.now() });
        };
        const editSections = (fn: (sections: Section[]) => Section[]) =>
          edit((s) => ({ content: { ...s.content, sections: fn(s.content.sections) } }));

        return {
          content: initialContent(),
          themeCustomized: false,
          lastSavedAt: null,
          contentIsSample: true,
          restoreFailed: false,
          setProfile: (patch) =>
            edit((s) => ({
              content: { ...s.content, profile: { ...s.content.profile, ...patch } },
            })),
          setTheme: (patch) =>
            edit((s) => ({
              content: { ...s.content, theme: { ...s.content.theme, ...patch } },
              themeCustomized: true,
            })),
          switchTemplate: (id) =>
            edit((s) =>
              s.contentIsSample
                ? {
                    content: structuredClone(getTemplate(id).starterContent),
                    themeCustomized: false,
                    contentIsSample: true,
                  }
                : {
                    content: {
                      ...s.content,
                      template: id,
                      // A look always arrives in its own light/dark mode, so its palette shows as
                      // designed; a colour the person picked themselves is kept.
                      theme: {
                        mode: getTemplate(id).defaultTheme.mode,
                        accent: s.themeCustomized
                          ? s.content.theme.accent
                          : getTemplate(id).defaultTheme.accent,
                      },
                    },
                  },
            ),
          loadSample: (id) =>
            edit(() => ({
              content: structuredClone(getTemplate(id).starterContent),
              themeCustomized: false,
              contentIsSample: true,
            })),
          addSection: (type) => editSections((sections) => [...sections, createEmptySection(type)]),
          updateSection: (id, section) =>
            editSections((sections) => sections.map((s) => (s.id === id ? section : s))),
          patchSection: (id, fn) =>
            editSections((sections) => sections.map((s) => (s.id === id ? fn(s) : s))),
          moveSection: (id, dir) =>
            editSections((sections) => {
              const from = sections.findIndex((s) => s.id === id);
              const to = from + dir;
              return from < 0 || to < 0 || to >= sections.length
                ? sections
                : moveItem(sections, from, to);
            }),
          toggleSection: (id) =>
            editSections((sections) =>
              sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
            ),
          removeSection: (id) => editSections((sections) => sections.filter((s) => s.id !== id)),
          replaceContent: (content) => edit(() => ({ content, themeCustomized: true })),
        };
      },
      {
        name: STORAGE_KEY,
        storage: validatingStorage,
        partialize: (state): Stored => ({
          content: state.content,
          themeCustomized: state.themeCustomized,
          lastSavedAt: state.lastSavedAt,
          contentIsSample: state.contentIsSample,
        }),
        merge: (persisted, current) => {
          // zustand calls merge even when nothing was saved yet (a first visit).
          if (persisted === undefined || persisted === null) return current;
          const stored = persisted as Stored;
          if (stored.unreadable || !stored.content) return { ...current, restoreFailed: true };
          return {
            ...current,
            content: stored.content,
            themeCustomized: stored.themeCustomized === true,
            lastSavedAt: typeof stored.lastSavedAt === 'number' ? stored.lastSavedAt : null,
            contentIsSample: stored.contentIsSample === true,
          };
        },
      },
    ),
  );
}

export const useEditorStore = createEditorStore();
