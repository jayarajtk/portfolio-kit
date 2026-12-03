import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { parseContent } from '../content/migrate';
import type { Content, Profile, Section, SectionType, TemplateId, Theme } from '../content/schema';
import { createEmptySection } from '../content/sections';
import { getTemplate } from '../templates/registry';

export const STORAGE_KEY = 'portfolio-kit:content:v1';

export interface EditorState {
  content: Content;
  /** Editor-only: once the person picks their own colours, template switches keep them. */
  themeCustomized: boolean;
  lastSavedAt: number | null;
  setProfile(patch: Partial<Profile>): void;
  setTheme(patch: Partial<Theme>): void;
  switchTemplate(id: TemplateId): void;
  loadSample(id: TemplateId): void;
  addSection(type: SectionType): void;
  updateSection(id: string, section: Section): void;
  moveSection(id: string, dir: -1 | 1): void;
  toggleSection(id: string): void;
  removeSection(id: string): void;
  replaceContent(content: Content): void;
}

type Persisted = Pick<EditorState, 'content' | 'themeCustomized' | 'lastSavedAt'>;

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
      (set) => {
        /** Every edit goes through here so the "Saved" indicator stays truthful. */
        const edit = (fn: (state: EditorState) => Partial<EditorState>) =>
          set((state) => ({ ...fn(state), lastSavedAt: Date.now() }));
        const editSections = (fn: (sections: Section[]) => Section[]) =>
          edit((s) => ({ content: { ...s.content, sections: fn(s.content.sections) } }));

        return {
          content: initialContent(),
          themeCustomized: false,
          lastSavedAt: null,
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
            edit((s) => ({
              content: {
                ...s.content,
                template: id,
                theme: s.themeCustomized ? s.content.theme : getTemplate(id).defaultTheme,
              },
            })),
          loadSample: (id) =>
            edit(() => ({
              content: structuredClone(getTemplate(id).starterContent),
              themeCustomized: false,
            })),
          addSection: (type) => editSections((sections) => [...sections, createEmptySection(type)]),
          updateSection: (id, section) =>
            editSections((sections) => sections.map((s) => (s.id === id ? section : s))),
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
        storage: createJSONStorage(() => localStorage),
        partialize: (state): Persisted => ({
          content: state.content,
          themeCustomized: state.themeCustomized,
          lastSavedAt: state.lastSavedAt,
        }),
        // Stored data is untrusted (older versions, manual edits): validate before using it.
        merge: (persisted, current) => {
          const stored = (persisted ?? {}) as Partial<Persisted>;
          const parsed = parseContent(stored.content);
          if (!parsed.ok) return current;
          return {
            ...current,
            content: parsed.content,
            themeCustomized: stored.themeCustomized === true,
            lastSavedAt: typeof stored.lastSavedAt === 'number' ? stored.lastSavedAt : null,
          };
        },
      },
    ),
  );
}

export const useEditorStore = createEditorStore();
