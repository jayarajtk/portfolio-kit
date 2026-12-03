import type { SectionProps } from './types';
import { isFilledTimelineItem } from './visibility';

export function TimelineSection({ section }: SectionProps<'timeline'>) {
  return (
    <ol className="relative space-y-10 border-l-2 border-[var(--border)] pl-6">
      {section.items.filter(isFilledTimelineItem).map((item, index) => (
        <li key={index} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-[33px] h-4 w-4 rounded-full border-4 border-[var(--bg)] bg-[var(--accent)]"
          />
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <h3 className="text-lg font-semibold break-words">{item.title}</h3>
            {item.period && (
              <p className="shrink-0 text-sm font-medium text-[var(--accent)]">{item.period}</p>
            )}
          </div>
          {item.subtitle && <p className="text-[var(--muted)]">{item.subtitle}</p>}
          {item.details.some((d) => d.trim()) && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              {item.details
                .filter((detail) => detail.trim())
                .map((detail, i) => (
                  <li key={i}>{detail}</li>
                ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
