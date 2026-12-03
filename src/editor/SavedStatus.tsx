import { useEffect, useState } from 'react';
import { formatSavedAt } from './savedTime';

export function SavedStatus({ savedAt }: { savedAt: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span role="status" className="text-xs text-stone-500">
      {formatSavedAt(savedAt, Math.max(now, savedAt ?? 0))}
    </span>
  );
}
