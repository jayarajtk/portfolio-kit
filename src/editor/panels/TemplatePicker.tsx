import { TEMPLATES } from '../../templates/registry';
import { clearAssets } from '../assets/db';
import { useEditorStore } from '../store';
import { buttonClass } from '../ui';
import { Panel } from './Panel';

export function TemplatePicker() {
  const current = useEditorStore((s) => s.content.template);
  const { switchTemplate, loadSample } = useEditorStore.getState();

  return (
    <Panel title="Template">
      <div role="radiogroup" aria-label="Template" className="grid grid-cols-1 gap-2">
        {TEMPLATES.map((template) => {
          const checked = template.id === current;
          return (
            <label
              key={template.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition focus-within:ring-2 focus-within:ring-indigo-400 ${
                checked
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-stone-200 bg-white hover:border-stone-400'
              }`}
            >
              <input
                type="radio"
                name="template"
                value={template.id}
                checked={checked}
                onChange={() => switchTemplate(template.id)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 rounded-full border-4 border-white shadow ring-1 ring-stone-300"
                style={{ backgroundColor: template.defaultTheme.accent }}
              />
              <span>
                <span className="block text-sm font-semibold text-stone-900">{template.label}</span>
                <span className="block text-xs text-stone-600">{template.description}</span>
              </span>
            </label>
          );
        })}
      </div>
      <button
        type="button"
        className={buttonClass}
        onClick={() => {
          if (
            window.confirm(
              'Replace everything you have entered with this template’s sample content? This can’t be undone.',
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
