import type { CardItem, Profile, Section, TimelineItem } from '../../content/schema';
import { isLinkable } from '../text';

const filled = (value: string) => value.trim() !== '';

/** Entries added in the editor but never filled in are not published. */
export function isFilledTimelineItem(item: TimelineItem): boolean {
  return [item.title, item.subtitle, item.period, ...item.details].some(filled);
}

export function isFilledCard(item: CardItem): boolean {
  return (
    [item.title, item.subtitle, item.description, item.url].some(filled) || Boolean(item.image)
  );
}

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
      return section.items.some(isFilledTimelineItem);
    case 'cards':
      return section.items.some(isFilledCard);
  }
}
