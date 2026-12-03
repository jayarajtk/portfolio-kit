import type { ReactNode } from 'react';

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-4 border-b border-stone-200 px-5 py-6">
      <h2 className="text-sm font-semibold tracking-wide text-stone-900 uppercase">{title}</h2>
      {children}
    </section>
  );
}
