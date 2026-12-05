import type { ReactNode } from 'react';
import type { Content, Section } from '../content/schema';
import { getTemplate } from '../templates/registry';
import type { TemplateLayout } from '../templates/types';
import type { AssetResolver } from './contentSource';
import { Hero } from './Hero';
import { CardsSection } from './sections/CardsSection';
import { ContactSection } from './sections/ContactSection';
import { GallerySection } from './sections/GallerySection';
import { TagsSection } from './sections/TagsSection';
import { TextSection } from './sections/TextSection';
import { TimelineSection } from './sections/TimelineSection';
import { isSectionRenderable } from './sections/visibility';
import { paletteFor, themeToCssVars } from './themeVars';

interface SiteProps {
  content: Content;
  resolveAsset: AssetResolver;
  heroSlot?: ReactNode;
}

function SectionBody({
  section,
  content,
  layout,
  resolveAsset,
}: {
  section: Section;
  content: Content;
  layout: TemplateLayout;
  resolveAsset: AssetResolver;
}) {
  const shared = { profile: content.profile, layout, resolveAsset };
  switch (section.type) {
    case 'text':
      return <TextSection section={section} {...shared} />;
    case 'timeline':
      return <TimelineSection section={section} {...shared} />;
    case 'tags':
      return <TagsSection section={section} {...shared} />;
    case 'cards':
      return <CardsSection section={section} {...shared} />;
    case 'gallery':
      return <GallerySection section={section} {...shared} />;
    case 'contact':
      return <ContactSection section={section} {...shared} />;
  }
}

export function Site({ content, resolveAsset, heroSlot }: SiteProps) {
  const { layout } = getTemplate(content.template);
  const sections = content.sections.filter((s) => isSectionRenderable(s, content.profile));

  return (
    <div
      style={themeToCssVars(content.theme, paletteFor(content.template, content.theme.mode))}
      className={`min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased ${layout.fontClass}`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-[var(--accent-fg)]"
      >
        Skip to content
      </a>
      <nav
        aria-label="Sections"
        className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 sm:px-6">
          <a href="#top" className={`shrink-0 font-semibold ${layout.headingClass}`}>
            {content.profile.name || 'Portfolio'}
          </a>
          <ul className="ml-auto flex gap-5 overflow-x-auto text-sm text-[var(--muted)]">
            {sections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a href={`#s-${section.id}`} className="hover:text-[var(--accent)]">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <Hero
        profile={content.profile}
        layout={layout}
        resolveAsset={resolveAsset}
        heroSlot={heroSlot}
      />
      <main id="main" className="mx-auto max-w-5xl space-y-24 px-4 pb-24 sm:px-6">
        {sections.map((section) => (
          <section
            key={section.id}
            id={`s-${section.id}`}
            aria-labelledby={`h-${section.id}`}
            className="scroll-mt-20"
          >
            <h2
              id={`h-${section.id}`}
              className={`mb-8 text-3xl break-words sm:text-4xl ${layout.headingClass}`}
            >
              <span aria-hidden="true" className="mb-3 block h-1 w-12 rounded bg-[var(--accent)]" />
              {section.title}
            </h2>
            <SectionBody
              section={section}
              content={content}
              layout={layout}
              resolveAsset={resolveAsset}
            />
          </section>
        ))}
      </main>
      <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
        © {new Date().getFullYear()} {content.profile.name}
      </footer>
    </div>
  );
}
