import { ArrowUpRight } from 'lucide-react';
import { isExternal, isLinkable } from '../text';
import { Paragraphs } from '../Paragraphs';
import type { SectionProps } from './types';
import { isFilledCard } from './visibility';

export function CardsSection({ section, layout, resolveAsset }: SectionProps<'cards'>) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {section.items.filter(isFilledCard).map((item, index) => {
        const image = resolveAsset(item.image);
        return (
          <article key={index} className={`flex flex-col overflow-hidden ${layout.cardClass}`}>
            {image && (
              <img
                src={image}
                alt={item.title}
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            )}
            <div className="flex flex-1 flex-col gap-2 p-6">
              <h3 className="text-xl font-semibold break-words">{item.title}</h3>
              {item.subtitle && (
                <p className="text-sm font-medium text-[var(--accent)]">{item.subtitle}</p>
              )}
              <div className="space-y-2 text-[var(--muted)]">
                <Paragraphs body={item.description} />
              </div>
              {isLinkable(item.url) && (
                <a
                  href={item.url}
                  {...(isExternal(item.url)
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  View
                  <span className="sr-only"> {item.title}</span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
