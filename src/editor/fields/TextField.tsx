import { useId } from 'react';
import { inputClass, labelClass } from '../ui';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  type?: 'text' | 'email' | 'tel' | 'url';
  placeholder?: string;
  error?: string;
  hideLabel?: boolean;
  /** Defaults to the schema's limit for short text. */
  maxLength?: number;
}

export function TextField({
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  error,
  hideLabel,
  maxLength = 200,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : labelClass}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${error ? 'border-red-500' : ''}`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
