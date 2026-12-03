import { X } from 'lucide-react';
import { iconButtonClass } from './ui';

export interface NoticeMessage {
  kind: 'error' | 'success';
  lines: string[];
}

export function Notice({ notice, onDismiss }: { notice: NoticeMessage; onDismiss: () => void }) {
  const error = notice.kind === 'error';
  return (
    <div
      role={error ? 'alert' : 'status'}
      aria-label="Notice"
      className={`flex items-start gap-3 border-b px-4 py-2 text-sm ${
        error
          ? 'border-red-200 bg-red-50 text-red-900'
          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
      }`}
    >
      <ul className="flex-1 space-y-0.5">
        {notice.lines.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
      <button type="button" className={iconButtonClass} aria-label="Dismiss" onClick={onDismiss}>
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
