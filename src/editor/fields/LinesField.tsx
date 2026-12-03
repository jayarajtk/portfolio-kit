import { useState } from 'react';
import { TextArea } from './TextArea';

interface LinesFieldProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  rows?: number;
}

/**
 * Edits a list of short strings as "one per line". The raw text is kept locally so typing
 * (including a trailing newline) feels natural; blank lines are dropped when the field loses focus.
 */
export function LinesField({ label, items, onChange, rows = 4 }: LinesFieldProps) {
  const [text, setText] = useState(() => items.join('\n'));
  return (
    <TextArea
      label={label}
      rows={rows}
      value={text}
      onChange={(value) => {
        setText(value);
        onChange(value.split('\n'));
      }}
      onBlur={() => {
        const cleaned = text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        setText(cleaned.join('\n'));
        onChange(cleaned);
      }}
    />
  );
}
