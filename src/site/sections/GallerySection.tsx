import type { SectionProps } from './types';

export function GallerySection({ section, resolveAsset }: SectionProps<'gallery'>) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {section.items.map((item, index) => {
        const src = resolveAsset(item.image);
        if (!src) return null;
        return (
          <figure key={index} className="overflow-hidden rounded-xl bg-[var(--surface)]">
            <img
              src={src}
              alt={item.caption || section.title}
              loading="lazy"
              className="aspect-square w-full object-cover transition duration-500 hover:scale-105"
            />
            {item.caption && (
              <figcaption className="px-3 py-2 text-sm text-[var(--muted)]">
                {item.caption}
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}
