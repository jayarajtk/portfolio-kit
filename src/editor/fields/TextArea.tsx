import { useId } from 'react';
import { inputClass, labelClass } from '../ui';

interface TextAreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  rows?: number;
  hint?: string;
  /** Defaults to the schema's limit for long text. */
  maxLength?: number;
}

export function TextArea({
  label,
  value,
  onChange,
  onBlur,
  rows = 4,
  hint,
  maxLength = 10_000,
}: TextAreaProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`${inputClass} resize-y`}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-stone-500">
          {hint}
        </p>
      )}
    </div>
  );
}
