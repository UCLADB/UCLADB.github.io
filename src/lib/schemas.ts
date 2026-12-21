import { z } from 'zod';

/**
 * Normalizes an asset path from YAML / Pages CMS into a canonical path
 * relative to `src/assets/` (e.g. "cabinet/ryan.jpg").
 */
export function normalizeAssetPath(raw: string): string {
  return raw
    .trim()
    .replace(/^\/+/, '')
    .replace(/^src\/assets\//, '');
}

const SUPPORTED_IMAGE_EXT_RE = /\.(jpg|jpeg|png|webp|avif)$/i;

/**
 * Non-empty relative path to an image inside `src/assets/`.
 */
export const AssetPathSchema = z
  .string()
  .trim()
  .min(1, 'Asset path cannot be empty')
  .transform(normalizeAssetPath)
  .refine((p) => !p.includes('..'), 'Asset path must not traverse directories')
  .refine(
    (p) => SUPPORTED_IMAGE_EXT_RE.test(p),
    'Image must use a supported format (.jpg, .jpeg, .png, .webp, .avif)',
  );

export const OptionalAssetPathSchema = z
  .union([AssetPathSchema, z.literal(''), z.null(), z.undefined()])
  .transform((val) => (typeof val === 'string' && val.length > 0 ? val : undefined));

export const OptionalUrlSchema = z
  .union([z.string().trim().url(), z.literal(''), z.null(), z.undefined()])
  .transform((val) => (typeof val === 'string' && val.length > 0 ? val : undefined));

const SocialLinkSchema = z.object({
  platform: z.enum(['instagram', 'facebook', 'twitter', 'linkedin', 'youtube']),
  label: z.string().trim().min(1),
  url: z.string().trim().url(),
});

export const SiteSchema = z.object({
  name: z.string().trim().min(1),
  shortName: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  description: z.string().trim().min(1),
  foundedYear: z.number().int().min(1990).max(2030),
  founderName: z.string().trim().min(1),
  brand: z.object({
    navLogo: AssetPathSchema,
    uclaLogo: AssetPathSchema,
    wordmark: AssetPathSchema,
  }),
  home: z.object({
    heroImage: AssetPathSchema,
    heroImageAlt: z.string().trim(),
    heroVideo: z.string().trim().optional(),
    joinHeading: z.string().trim().min(1),
    joinVideoId: z.string().trim().min(1).optional(),
    joinVideoTitle: z.string().trim().min(1).optional(),
    aboutHeading: z.string().trim().min(1),
    aboutImage: AssetPathSchema,
    aboutImageAlt: z.string().trim().min(1),
    aboutParagraphs: z.array(z.string().trim().min(1)).min(1),
  }),
  support: z.object({
    heroImage: AssetPathSchema,
    heading: z.string().trim().min(1),
    introHeading: z.string().trim().min(1),
    body: z.string().trim().min(1),
    closingNote: z.string().trim().min(1),
    donationUrl: OptionalUrlSchema,
    donationButtonLabel: z.string().trim().min(1).default('Donate via UCLA Giving'),
    sponsorshipNote: z.string().trim().min(1),
    sponsorsHeading: z.string().trim().min(1),
  }),
  contactEmails: z.array(z.string().trim().email()).min(1),
  socials: z.array(SocialLinkSchema).min(1),
});

export const AnnouncementsSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        body: z.string().trim().min(1),
        date: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format')
          .optional(),
        linkLabel: z.string().trim().min(1).optional(),
        linkUrl: OptionalUrlSchema,
      }),
    )
    .default([]),
});

export const CabinetSchema = z.object({
  term: z.string().trim().min(1),
  heading: z.string().trim().min(1),
  teamPhoto: OptionalAssetPathSchema,
  teamPhotoCaption: z.string().trim().optional(),
  teamPhotoAlt: z.string().trim().optional(),
  members: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        role: z.string().trim().min(1),
        photo: AssetPathSchema,
        major: z.string().trim().optional(),
        year: z.string().trim().optional(),
      }),
    )
    .min(1),
});

export const HistorySchema = z.object({
  heading: z.string().trim().min(1),
  intro: z.string().trim().min(1),
  milestones: z
    .array(
      z.object({
        year: z.string().trim().min(1),
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
        highlight: z.string().trim().optional(),
      }),
    )
    .default([]),
});

export const ResultsSchema = z.object({
  heading: z.string().trim().min(1).default('Race Results'),
  intro: z.string().trim().optional(),
  seasons: z
    .array(
      z.object({
        season: z.string().trim().min(1),
        events: z
          .array(
            z.object({
              event: z.string().trim().min(1),
              date: z.string().trim().min(1),
              location: z.string().trim().min(1),
              crew: z.string().trim().min(1),
              placement: z.string().trim().min(1),
              notes: z.string().trim().optional(),
            }),
          )
          .min(1),
      }),
    )
    .default([]),
});

export const AlumniSchema = z.object({
  heading: z.string().trim().min(1).default('Alumni & Past Members'),
  intro: z.string().trim().optional(),
  members: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        gradYear: z.number().int().min(2004).max(2040).optional(),
        majors: z.array(z.string().trim().min(1)).default([]),
        minors: z.array(z.string().trim().min(1)).default([]),
        cabinetRoles: z.array(z.string().trim().min(1)).default([]),
        postGradTeams: z.array(z.string().trim().min(1)).default([]),
      }),
    )
    .default([]),
});

export const RecruitmentSchema = z.object({
  status: z.enum(['open', 'closed']),
  heroImage: AssetPathSchema,
  heroEyebrow: z.string().trim().min(1),
  cycleLabel: z.string().trim().min(1),
  nextCycleLabel: z.string().trim().min(1),
  closedMessage: z.string().trim().min(1),
  interestFormUrl: OptionalUrlSchema,
  interestFormLabel: z.string().trim().min(1).default('Interest Form'),
  scheduleHeading: z.string().trim().min(1),
  scheduleImage: OptionalAssetPathSchema,
  scheduleImageAlt: z.string().trim().optional(),
  paragraphs: z.array(z.string().trim().min(1)).min(1),
  videoHeading: z.string().trim().optional(),
  videoId: z.string().trim().optional(),
  videoTitle: z.string().trim().optional(),
});

export const FaqSchema = z.object({
  heroImage: AssetPathSchema,
  heading: z.string().trim().min(1),
  intro: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        question: z.string().trim().min(1),
        answer: z.string().trim().min(1),
      }),
    )
    .min(1),
});

export const SponsorsSchema = z.object({
  sponsors: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        logo: AssetPathSchema,
        url: OptionalUrlSchema,
        tier: z.string().trim().optional(),
      }),
    )
    .default([]),
  legacyBannerImage: OptionalAssetPathSchema,
  legacyBannerAlt: z.string().trim().optional(),
});

const AlbumSlugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]+$/, 'Album slug must be lowercase alphanumeric or hyphens');

const PhotoMetaOverrideSchema = z.object({
  alt: z.string().trim().min(1).optional(),
  caption: z.string().trim().min(1).optional(),
});

export const GalleryAlbumSchema = z.object({
  slug: AlbumSlugSchema,
  title: z.string().trim().min(1),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}$/, 'Album date must be YYYY-MM format'),
  location: z.string().trim().optional(),
  cover: z.string().trim().optional(),
  photoMeta: z.record(z.string(), PhotoMetaOverrideSchema).optional(),
});

export const GallerySchema = z
  .object({
    heroImage: OptionalAssetPathSchema,
    heading: z.string().trim().min(1),
    intro: z.string().trim().optional(),
    albums: z.array(GalleryAlbumSchema).min(1),
  })
  .refine(
    (data) => new Set(data.albums.map((a) => a.slug)).size === data.albums.length,
    'Gallery album slugs must be unique',
  );

export type SiteContent = z.infer<typeof SiteSchema>;
export type AnnouncementsContent = z.infer<typeof AnnouncementsSchema>;
export type CabinetContent = z.infer<typeof CabinetSchema>;
export type HistoryContent = z.infer<typeof HistorySchema>;
export type ResultsContent = z.infer<typeof ResultsSchema>;
export type AlumniContent = z.infer<typeof AlumniSchema>;
export type RecruitmentContent = z.infer<typeof RecruitmentSchema>;
export type FaqContent = z.infer<typeof FaqSchema>;
export type SponsorsContent = z.infer<typeof SponsorsSchema>;
export type GalleryAlbum = z.infer<typeof GalleryAlbumSchema>;
export type GalleryContent = z.infer<typeof GallerySchema>;
