import { AlertTriangle } from 'lucide-react';
import { useId, useState } from 'react';
import { paletteFor } from '../../site/themeVars';
import { meetsAA } from '../contrast';
import { TextField } from '../fields/TextField';
import { useEditorStore } from '../store';
import { labelClass } from '../ui';
import { Panel } from './Panel';

export function ThemePanel() {
  const theme = useEditorStore((s) => s.content.theme);
  const templateId = useEditorStore((s) => s.content.template);
  const { setTheme } = useEditorStore.getState();
  const colorId = useId();
  const readable = meetsAA(theme.accent, paletteFor(templateId, theme.mode).bg);
  // Half-typed codes like "#12" are kept locally and only saved once they are complete.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Panel title="Colours">
      <div className="flex items-end gap-3">
        <div>
          <label htmlFor={colorId} className={labelClass}>
            Accent colour
          </label>
          <input
            id={colorId}
            type="color"
            value={theme.accent}
            onChange={(event) => {
              setDraft(null);
              setTheme({ accent: event.target.value });
            }}
            className="h-10 w-14 cursor-pointer rounded border border-stone-300 bg-white"
          />
        </div>
        <div className="flex-1">
          <TextField
            label="Accent colour code"
            value={draft ?? theme.accent}
            onChange={(value) => {
              setDraft(value);
              if (/^#[0-9a-fA-F]{6}$/.test(value)) setTheme({ accent: value.toLowerCase() });
            }}
            onBlur={() => setDraft(null)}
            error={
              draft !== null && !/^#[0-9a-fA-F]{6}$/.test(draft)
                ? 'Use a code like #3366ff'
                : undefined
            }
          />
        </div>
      </div>
      <fieldset>
        <legend className={labelClass}>Background</legend>
        <div className="flex gap-2">
          {(['light', 'dark'] as const).map((mode) => (
            <label
              key={mode}
              className={`flex-1 cursor-pointer rounded-md border px-3 py-2 text-center text-sm capitalize focus-within:ring-2 focus-within:ring-indigo-400 ${
                theme.mode === mode
                  ? 'border-indigo-500 bg-indigo-50 font-semibold'
                  : 'border-stone-300 bg-white'
              }`}
            >
              <input
                type="radio"
                name="mode"
                value={mode}
                checked={theme.mode === mode}
                onChange={() => setTheme({ mode })}
                className="sr-only"
              />
              {mode}
            </label>
          ))}
        </div>
      </fieldset>
      {!readable && (
        <p role="status" className="flex gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
          This colour may be hard to read on a {theme.mode} background. Try a{' '}
          {theme.mode === 'light' ? 'darker' : 'lighter'} shade.
        </p>
      )}
    </Panel>
  );
}
