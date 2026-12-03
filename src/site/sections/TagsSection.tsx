import type { SectionProps } from './types';

export function TagsSection({ section }: SectionProps<'tags'>) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {section.items
        .filter((tag) => tag.trim())
        .map((tag, index) => (
          <li
            key={index}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-sm font-medium"
          >
            {tag}
          </li>
        ))}
    </ul>
  );
}
