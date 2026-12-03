import { useState } from 'react';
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

/**
 * Only valid links are saved. While someone is part-way through typing one ("mysite"), the text
 * is kept here as a draft. The draft remembers which saved value it was typed over, so it is
 * dropped if that value changes from elsewhere (for example when items are reordered).
 */
export function UrlField({ label, value, onChange, hideLabel }: UrlFieldProps) {
  const [draft, setDraft] = useState<{ text: string; base: string } | null>(null);
  const shown = draft && draft.base === value ? draft.text : value;

  function commit(text: string) {
    if (isSafeUrl(text)) {
      setDraft(null);
      if (text !== value) onChange(text);
    } else {
      setDraft({ text, base: value });
    }
  }

  return (
    <TextField
      label={label}
      hideLabel={hideLabel}
      type="url"
      maxLength={2048}
      value={shown}
      placeholder="https://"
      onChange={commit}
      onBlur={() => commit(normalizeUrl(shown))}
      error={isSafeUrl(shown) ? undefined : URL_ERROR}
    />
  );
}
