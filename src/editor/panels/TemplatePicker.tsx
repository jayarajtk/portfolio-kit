import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { paletteFor } from '../../site/themeVars';
import { GROUP_LABELS, TEMPLATE_GROUPS, type TemplateGroup } from '../../templates/groups';
import { getTemplate, looksInGroup } from '../../templates/registry';
import { clearAssets } from '../assets/db';
import { useEditorStore } from '../store';
import { buttonClass } from '../ui';
import { Panel } from './Panel';

export function TemplatePicker() {
  const current = useEditorStore((s) => s.content.template);
  const { switchTemplate, loadSample } = useEditorStore.getState();
  const currentGroup = getTemplate(current).group;
  const [group, setGroup] = useState<TemplateGroup>(currentGroup);
  // When the look changes from elsewhere (import, reset), show its group.
  const [seen, setSeen] = useState(current);
  if (current !== seen) {
    setSeen(current);
    setGroup(currentGroup);
  }
  const baseId = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  function onTabKey(event: KeyboardEvent, index: number) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + TEMPLATE_GROUPS.length) % TEMPLATE_GROUPS.length;
    setGroup(TEMPLATE_GROUPS[next] as TemplateGroup);
    tabs.current[next]?.focus();
  }

  return (
    <Panel title="Template">
      <div role="tablist" aria-label="Template group" className="flex flex-wrap gap-1.5">
        {TEMPLATE_GROUPS.map((g, index) => {
          const selected = g === group;
          return (
            <button
              key={g}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${g}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setGroup(g)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={`rounded-full px-3 py-1 text-xs font-medium focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none ${
                selected
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-stone-700 ring-1 ring-stone-300 hover:ring-stone-400'
              }`}
            >
              {GROUP_LABELS[g]}
              {g === currentGroup && !selected && <span className="sr-only"> (current look)</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${group}`}>
        <div role="radiogroup" aria-label="Look" className="grid grid-cols-1 gap-2">
          {looksInGroup(group).map((look) => {
            const checked = look.id === current;
            const background = paletteFor(look.id, look.defaultTheme.mode).bg;
            return (
              <label
                key={look.id}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition focus-within:ring-2 focus-within:ring-indigo-400 ${
                  checked
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-stone-200 bg-white hover:border-stone-400'
                }`}
              >
                <input
                  type="radio"
                  name="look"
                  value={look.id}
                  checked={checked}
                  onChange={() => switchTemplate(look.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ring-1 ring-stone-300"
                  style={{ backgroundColor: background }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: look.defaultTheme.accent }}
                  />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-stone-900">{look.label}</span>
                  <span className="block text-xs text-stone-600">{look.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
      <button
        type="button"
        className={buttonClass}
        onClick={() => {
          if (
            window.confirm(
              'Replace everything you have entered with this look’s sample content? This can’t be undone.',
            )
          ) {
            void clearAssets();
            loadSample(current);
          }
        }}
      >
        Start over with sample content
      </button>
    </Panel>
  );
}
