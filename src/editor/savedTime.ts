const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

export function formatSavedAt(savedAt: number | null, now: number): string {
  if (savedAt === null) return 'Not edited yet';
  const seconds = Math.round((savedAt - now) / 1000);
  if (seconds > -45) return 'Saved just now';
  const minutes = Math.round(seconds / 60);
  if (minutes > -60) return `Saved ${formatter.format(minutes, 'minute')}`;
  const hours = Math.round(minutes / 60);
  if (hours > -24) return `Saved ${formatter.format(hours, 'hour')}`;
  return `Saved ${formatter.format(Math.round(hours / 24), 'day')}`;
}
