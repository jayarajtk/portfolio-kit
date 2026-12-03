import { useState } from 'react';
import { TextArea } from './TextArea';

interface LinesFieldProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  maxItems: number;
  maxLineLength: number;
  rows?: number;
}

function limit(lines: string[], maxItems: number, maxLineLength: number): string[] {
  return lines.slice(0, maxItems).map((line) => line.slice(0, maxLineLength));
}

/**
 * Edits a list of short strings as "one per line". The raw text is kept locally so typing
 * (including a trailing newline) feels natural; blank lines are dropped when the field loses focus.
 * If the list changes from elsewhere (reordering, import), the text is re-synced from it.
 */
export function LinesField({
  label,
  items,
  onChange,
  maxItems,
  maxLineLength,
  rows = 4,
}: LinesFieldProps) {
  const [text, setText] = useState(() => items.join('\n'));
  const [synced, setSynced] = useState(items);
  if (items !== synced) {
    setSynced(items);
    if (items.join('\n') !== text) setText(items.join('\n'));
  }

  return (
    <TextArea
      label={label}
      rows={rows}
      value={text}
      onChange={(value) => {
        setText(value);
        onChange(limit(value.split('\n'), maxItems, maxLineLength));
      }}
      onBlur={() => {
        const cleaned = limit(
          text
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
          maxItems,
          maxLineLength,
        );
        setText(cleaned.join('\n'));
        onChange(cleaned);
      }}
    />
  );
}
