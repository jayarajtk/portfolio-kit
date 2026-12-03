import { Mail, Phone } from 'lucide-react';
import { isExternal, isLinkable } from '../text';
import { Paragraphs } from '../Paragraphs';
import type { SectionProps } from './types';

const linkClass =
  'inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 font-medium transition hover:border-[var(--accent)]';

export function ContactSection({ section, profile }: SectionProps<'contact'>) {
  const links = profile.links.filter((link) => link.label.trim() && isLinkable(link.url));
  return (
    <div className="space-y-6">
      <div className="max-w-2xl space-y-3 text-lg text-[var(--muted)]">
        <Paragraphs body={section.body} />
      </div>
      <div className="flex flex-wrap gap-3">
        {profile.email.trim() && (
          <a
            href={`mailto:${profile.email.trim()}`}
            className={`${linkClass} bg-[var(--accent)] text-[var(--accent-fg)]`}
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            {profile.email.trim()}
          </a>
        )}
        {profile.phone.trim() && (
          <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className={linkClass}>
            <Phone aria-hidden="true" className="h-4 w-4" />
            {profile.phone.trim()}
          </a>
        )}
        {links.map((link) => (
          <a
            key={`${link.label}-${link.url}`}
            href={link.url}
            {...(isExternal(link.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={linkClass}
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
