import { isSafeUrl } from '../../content/schema';
import { TextField } from './TextField';
import { normalizeUrl } from './url';

const URL_ERROR = 'Links must start with https://, http://, mailto: or tel:';

interface UrlFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hideLabel?: boolean;
}

export function UrlField({ label, value, onChange, hideLabel }: UrlFieldProps) {
  return (
    <TextField
      label={label}
      hideLabel={hideLabel}
      type="url"
      value={value}
      placeholder="https://"
      onChange={onChange}
      onBlur={() => {
        const normalized = normalizeUrl(value);
        if (normalized !== value) onChange(normalized);
      }}
      error={isSafeUrl(value) ? undefined : URL_ERROR}
    />
  );
}
