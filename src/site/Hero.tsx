import { Download, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Profile } from '../content/schema';
import type { TemplateLayout } from '../templates/types';
import type { AssetResolver } from './contentSource';
import { HeroFallback } from './HeroFallback';
import { isExternal, isLinkable } from './text';

interface HeroProps {
  profile: Profile;
  layout: TemplateLayout;
  resolveAsset: AssetResolver;
  heroSlot?: ReactNode;
}

export function Hero({ profile, layout, resolveAsset, heroSlot }: HeroProps) {
  const photo = resolveAsset(profile.photo);
  const resume = resolveAsset(profile.resume);
  const links = profile.links.filter((link) => link.label.trim() && isLinkable(link.url));
  const centered = layout.heroAlign === 'center';

  return (
    <header id="top" className="relative isolate flex min-h-[88vh] items-center overflow-hidden">
      <div className="absolute inset-0 -z-20">{heroSlot ?? <HeroFallback />}</div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: centered
            ? 'radial-gradient(55% 45% at 50% 50%, color-mix(in srgb, var(--bg) 82%, transparent), transparent 100%)'
            : 'linear-gradient(90deg, var(--bg) 0%, color-mix(in srgb, var(--bg) 75%, transparent) 45%, transparent 75%)',
        }}
      />
      <div
        className={`mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-28 sm:px-6 ${
          centered ? 'items-center text-center' : 'items-start'
        }`}
      >
        {photo && (
          <img
            src={photo}
            alt={profile.name}
            className="h-28 w-28 rounded-full object-cover shadow-lg ring-4 ring-[var(--accent)]"
          />
        )}
        <div className="max-w-2xl space-y-4">
          <h1 className={`text-4xl leading-tight break-words sm:text-6xl ${layout.headingClass}`}>
            {profile.name}
          </h1>
          {profile.headline && (
            <p className="text-lg text-[var(--muted)] sm:text-xl">{profile.headline}</p>
          )}
          {profile.location && (
            <p
              className={`flex items-center gap-1.5 text-sm text-[var(--muted)] ${
                centered ? 'justify-center' : ''
              }`}
            >
              <MapPin aria-hidden="true" className="h-4 w-4" />
              {profile.location}
            </p>
          )}
        </div>
        {(links.length > 0 || resume) && (
          <div className={`flex flex-wrap gap-3 ${centered ? 'justify-center' : ''}`}>
            {resume && (
              <a
                href={resume}
                download
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow transition hover:opacity-90"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Download résumé
              </a>
            )}
            {links.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                {...(isExternal(link.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:border-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
