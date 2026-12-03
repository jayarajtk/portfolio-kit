import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { SECTION_TYPES, type SectionType } from '../../content/schema';
import { TextField } from '../fields/TextField';
import { SectionEditor } from '../sections/SectionEditor';
import { useEditorStore } from '../store';
import { buttonClass, iconButtonClass, inputClass } from '../ui';
import { Panel } from './Panel';

const MAX_SECTIONS = 30;

const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  text: 'Text (about, summary)',
  timeline: 'Timeline (experience, education)',
  tags: 'Tags (skills, specialties)',
  cards: 'Cards (projects, publications)',
  gallery: 'Gallery (photos)',
  contact: 'Contact',
};

export function SectionList() {
  const sections = useEditorStore((s) => s.content.sections);
  const { updateSection, patchSection, moveSection, toggleSection, removeSection, addSection } =
    useEditorStore.getState();
  const [openId, setOpenId] = useState<string | null>(null);
  const [newType, setNewType] = useState<SectionType>('text');
  const selectId = useId();

  return (
    <Panel title="Sections">
      <ul className="space-y-2">
        {sections.map((section, index) => {
          const open = openId === section.id;
          const name = section.title || 'Untitled section';
          return (
            <li key={section.id} className="rounded-lg border border-stone-200 bg-white">
              <div className="flex items-center gap-1 px-2 py-1.5">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-label={`Edit ${name}`}
                  onClick={() => setOpenId(open ? null : section.id)}
                  className={`flex flex-1 items-center gap-2 rounded px-1 py-1 text-left text-sm font-medium focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none ${
                    section.visible ? 'text-stone-900' : 'text-stone-400 line-through'
                  }`}
                >
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition ${open ? 'rotate-180' : ''}`}
                  />
                  <span className="truncate">{name}</span>
                </button>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label={`${section.visible ? 'Hide' : 'Show'} ${name}`}
                  onClick={() => toggleSection(section.id)}
                >
                  {section.visible ? (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label={`Move ${name} up`}
                  disabled={index === 0}
                  onClick={() => moveSection(section.id, -1)}
                >
                  <ArrowUp aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label={`Move ${name} down`}
                  disabled={index === sections.length - 1}
                  onClick={() => moveSection(section.id, 1)}
                >
                  <ArrowDown aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className={iconButtonClass}
                  aria-label={`Delete ${name}`}
                  onClick={() => {
                    if (window.confirm(`Delete the “${name}” section? This can’t be undone.`)) {
                      removeSection(section.id);
                    }
                  }}
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              {open && (
                <div className="space-y-4 border-t border-stone-200 px-3 py-4">
                  <TextField
                    label="Section title"
                    value={section.title}
                    onChange={(title) => updateSection(section.id, { ...section, title })}
                  />
                  <SectionEditor
                    section={section}
                    onChange={(next) => updateSection(section.id, next)}
                    onPatch={(fn) => patchSection(section.id, fn)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex gap-2">
        <label htmlFor={selectId} className="sr-only">
          New section type
        </label>
        <select
          id={selectId}
          value={newType}
          onChange={(event) => setNewType(event.target.value as SectionType)}
          className={inputClass}
        >
          {SECTION_TYPES.map((type) => (
            <option key={type} value={type}>
              {SECTION_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={buttonClass}
          disabled={sections.length >= MAX_SECTIONS}
          onClick={() => addSection(newType)}
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add section
        </button>
      </div>
    </Panel>
  );
}
