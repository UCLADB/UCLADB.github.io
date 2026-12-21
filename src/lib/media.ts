import type { ImageMetadata } from 'astro';
import { normalizeAssetPath, type GalleryAlbum } from './schemas';

const allAssets = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/**/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

const assetMap = new Map<string, ImageMetadata>();
for (const [key, mod] of Object.entries(allAssets)) {
  const normalized = key.replace(/^\.\.\/assets\//, '');
  assetMap.set(normalized, mod.default);
}

const naturalCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export function getAssetImage(assetPath: string): ImageMetadata {
  const key = normalizeAssetPath(assetPath);
  const img = assetMap.get(key);
  if (!img) {
    throw new Error(
      `Image asset not found: "src/assets/${key}". Ensure the file exists and uses a supported extension.`,
    );
  }
  return img;
}

export interface ResolvedAlbumPhoto {
  filename: string;
  image: ImageMetadata;
  alt: string;
  caption?: string;
}

export interface ResolvedAlbum {
  album: GalleryAlbum;
  cover: ImageMetadata;
  coverAlt: string;
  photos: ResolvedAlbumPhoto[];
}

export function resolveGalleryAlbum(album: GalleryAlbum): ResolvedAlbum {
  const prefix = `gallery/${album.slug}/`;
  const entries = [...assetMap.entries()]
    .filter(([key]) => key.startsWith(prefix))
    .map(([key, image]) => ({
      filename: key.slice(prefix.length),
      image,
    }));

  if (entries.length === 0) {
    throw new Error(`Gallery album "${album.slug}" has no images in src/assets/${prefix}`);
  }

  // Sort cover.* first if present, then natural sort remaining photos
  entries.sort((a, b) => {
    const aCover = /^cover\./i.test(a.filename);
    const bCover = /^cover\./i.test(b.filename);
    if (aCover && !bCover) return -1;
    if (!aCover && bCover) return 1;
    return naturalCollator.compare(a.filename, b.filename);
  });

  const explicitCoverName = album.cover ? album.cover.trim().toLowerCase() : undefined;
  let coverEntry = explicitCoverName
    ? entries.find((e) => e.filename.toLowerCase() === explicitCoverName)
    : undefined;

  if (explicitCoverName && !coverEntry) {
    throw new Error(
      `Configured cover "${album.cover}" not found in src/assets/${prefix}`,
    );
  }

  if (!coverEntry) {
    coverEntry = entries.find((e) => /^cover\./i.test(e.filename)) ?? entries[0];
  }
  if (!coverEntry) {
    throw new Error(`Unable to determine cover image for album "${album.slug}"`);
  }

  const photos: ResolvedAlbumPhoto[] = entries.map((entry, idx) => {
    const override = album.photoMeta?.[entry.filename];
    return {
      filename: entry.filename,
      image: entry.image,
      alt: override?.alt ?? `${album.title} — Photo ${idx + 1}`,
      caption: override?.caption,
    };
  });

  const coverOverride = album.photoMeta?.[coverEntry.filename];
  return {
    album,
    cover: coverEntry.image,
    coverAlt: coverOverride?.alt ?? `${album.title} cover photo`,
    photos,
  };
}
