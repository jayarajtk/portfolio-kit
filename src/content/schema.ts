import { z } from 'zod';

export const TEMPLATE_IDS = [
  'developer',
  'educator',
  'healthcare',
  'creative',
  'business',
  'developer-terminal',
  'developer-minimal',
  'educator-chalkboard',
  'educator-classic',
  'healthcare-soft',
  'healthcare-clinical',
  'creative-gallery',
  'creative-neon',
  'business-executive',
  'business-clean',
  'other-minimal',
  'other-bold',
  'other-starfield',
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const SECTION_TYPES = ['text', 'timeline', 'tags', 'cards', 'gallery', 'contact'] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const CURRENT_SCHEMA_VERSION = 1;

const ALLOWED_URL_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];

/** Only http(s), mailto and tel links can ever be rendered; this blocks `javascript:` and `data:` URLs. */
export function isSafeUrl(value: string): boolean {
  if (value === '') return true;
  try {
    return ALLOWED_URL_SCHEMES.includes(new URL(value.trim()).protocol);
  } catch {
    return false;
  }
}

export const safeUrlSchema = z
  .string()
  .max(2048)
  .refine(isSafeUrl, { message: 'Links must start with https://, http://, mailto: or tel:' });

export const ASSET_ID_PATTERN = /^[a-z0-9]{8,32}$/;
export const assetRefSchema = z
  .string()
  .regex(/^asset:[a-z0-9]{8,32}$/, { message: 'Invalid file reference' });

const shortText = z.string().max(200);
const longText = z.string().max(10_000);
const sectionBase = {
  id: z.string().min(1).max(64),
  title: shortText,
  visible: z.boolean(),
};

export const linkSchema = z.object({ label: shortText, url: safeUrlSchema });

export const themeSchema = z.object({
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, { message: 'Use a colour like #3366ff' }),
  mode: z.enum(['light', 'dark']),
});

export const profileSchema = z.object({
  name: shortText,
  headline: shortText,
  location: shortText,
  email: z.string().max(254),
  phone: z.string().max(40),
  photo: assetRefSchema.optional(),
  resume: assetRefSchema.optional(),
  links: z.array(linkSchema).max(20),
});

export const timelineItemSchema = z.object({
  title: shortText,
  subtitle: shortText,
  period: shortText,
  details: z.array(z.string().max(1000)).max(30),
});

export const cardItemSchema = z.object({
  title: shortText,
  subtitle: shortText,
  description: longText,
  url: safeUrlSchema,
  image: assetRefSchema.optional(),
});

export const galleryItemSchema = z.object({ image: assetRefSchema, caption: shortText });

export const sectionSchema = z.discriminatedUnion('type', [
  z.object({ ...sectionBase, type: z.literal('text'), body: longText }),
  z.object({
    ...sectionBase,
    type: z.literal('timeline'),
    items: z.array(timelineItemSchema).max(50),
  }),
  z.object({ ...sectionBase, type: z.literal('tags'), items: z.array(shortText).max(100) }),
  z.object({ ...sectionBase, type: z.literal('cards'), items: z.array(cardItemSchema).max(50) }),
  z.object({
    ...sectionBase,
    type: z.literal('gallery'),
    items: z.array(galleryItemSchema).max(60),
  }),
  z.object({ ...sectionBase, type: z.literal('contact'), body: longText }),
]);

export const contentSchema = z.object({
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
  template: z.enum(TEMPLATE_IDS),
  theme: themeSchema,
  profile: profileSchema,
  sections: z.array(sectionSchema).max(30),
});

export type Content = z.infer<typeof contentSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type TimelineItem = z.infer<typeof timelineItemSchema>;
export type CardItem = z.infer<typeof cardItemSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type SectionOfType<T extends SectionType> = Extract<Section, { type: T }>;
