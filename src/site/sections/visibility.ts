import type { Profile, Section } from '../../content/schema';
import { isLinkable } from '../text';

/** A section is rendered only when it is visible and has something to show. */
export function isSectionRenderable(section: Section, profile: Profile): boolean {
  if (!section.visible) return false;
  switch (section.type) {
    case 'text':
      return section.body.trim() !== '';
    case 'contact':
      return (
        section.body.trim() !== '' ||
        profile.email.trim() !== '' ||
        profile.phone.trim() !== '' ||
        profile.links.some((link) => link.label.trim() && isLinkable(link.url))
      );
    case 'tags':
      return section.items.some((tag) => tag.trim());
    case 'gallery':
      return section.items.length > 0;
    case 'timeline':
    case 'cards':
      return section.items.length > 0;
  }
}
