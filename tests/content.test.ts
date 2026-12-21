import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getAlumniContent,
  getAnnouncementsContent,
  getCabinetContent,
  getFaqContent,
  getGalleryContent,
  getHistoryContent,
  getRecruitmentContent,
  getResultsContent,
  getSiteContent,
  getSponsorsContent,
  getYearsActive,
} from '../src/lib/content';
import { normalizeAssetPath } from '../src/lib/schemas';

const ASSETS_DIR = path.resolve(process.cwd(), 'src/assets');
const GALLERY_ASSETS_DIR = path.join(ASSETS_DIR, 'gallery');
const SUPPORTED_IMAGE_RE = /\.(jpg|jpeg|png|webp|avif)$/i;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB

function assertAssetExists(relativePath: string | undefined, label: string) {
  if (!relativePath) return;
  const fullPath = path.join(ASSETS_DIR, relativePath);
  expect(
    fs.existsSync(fullPath),
    `Missing asset for ${label}: expected src/assets/${relativePath}`,
  ).toBe(true);
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

describe('YAML content schemas', () => {
  it('validates site.yaml and all referenced assets exist', () => {
    const site = getSiteContent();
    expect(site.name).toBe('UCLA Dragon Boat');
    expect(site.foundedYear).toBe(2004);
    assertAssetExists(site.brand.navLogo, 'site.brand.navLogo');
    assertAssetExists(site.brand.uclaLogo, 'site.brand.uclaLogo');
    assertAssetExists(site.brand.wordmark, 'site.brand.wordmark');
    assertAssetExists(site.home.heroImage, 'site.home.heroImage');
    assertAssetExists(site.home.aboutImage, 'site.home.aboutImage');
    assertAssetExists(site.support.heroImage, 'site.support.heroImage');
  });

  it('validates cabinet.yaml and all officer headshots exist', () => {
    const cabinet = getCabinetContent();
    expect(cabinet.members.length).toBeGreaterThan(0);
    assertAssetExists(cabinet.teamPhoto, 'cabinet.teamPhoto');
    for (const member of cabinet.members) {
      assertAssetExists(member.photo, `cabinet member ${member.name}`);
    }
  });

  it('validates recruitment.yaml and referenced assets exist', () => {
    const recruitment = getRecruitmentContent();
    assertAssetExists(recruitment.heroImage, 'recruitment.heroImage');
    assertAssetExists(recruitment.scheduleImage, 'recruitment.scheduleImage');
  });

  it('validates faq.yaml and referenced hero exists', () => {
    const faq = getFaqContent();
    expect(faq.items.length).toBeGreaterThan(0);
    assertAssetExists(faq.heroImage, 'faq.heroImage');
  });

  it('validates sponsors.yaml and referenced sponsor logos exist', () => {
    const sponsors = getSponsorsContent();
    assertAssetExists(sponsors.legacyBannerImage, 'sponsors.legacyBannerImage');
    for (const sponsor of sponsors.sponsors) {
      assertAssetExists(sponsor.logo, `sponsor ${sponsor.name}`);
    }
  });

  it('validates optional sections (announcements, history, results, alumni)', () => {
    expect(() => getAnnouncementsContent()).not.toThrow();
    const history = getHistoryContent();
    expect(history.milestones.length).toBeGreaterThan(0);
    expect(() => getResultsContent()).not.toThrow();
    expect(() => getAlumniContent()).not.toThrow();
  });
});

describe('Gallery albums & folder sync', () => {
  it('maintains 1:1 sync between gallery.yaml and src/assets/gallery/* folders', () => {
    const gallery = getGalleryContent();
    const yamlSlugs = gallery.albums.map((a) => a.slug).sort();
    const diskSlugs = fs
      .readdirSync(GALLERY_ASSETS_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    expect(yamlSlugs).toEqual(diskSlugs);
  });

  it('ensures every album folder has >=1 image and valid cover/photoMeta references', () => {
    const gallery = getGalleryContent();
    for (const album of gallery.albums) {
      const albumDir = path.join(GALLERY_ASSETS_DIR, album.slug);
      const files = fs
        .readdirSync(albumDir)
        .filter((f) => SUPPORTED_IMAGE_RE.test(f));

      expect(
        files.length,
        `Album "${album.slug}" must contain at least one image`,
      ).toBeGreaterThan(0);

      if (album.cover) {
        const lowerFiles = new Set(files.map((f) => f.toLowerCase()));
        expect(
          lowerFiles.has(album.cover.toLowerCase()),
          `Album "${album.slug}" cover "${album.cover}" not found in src/assets/gallery/${album.slug}/`,
        ).toBe(true);
      }

      if (album.photoMeta) {
        const fileSet = new Set(files);
        for (const filename of Object.keys(album.photoMeta)) {
          expect(
            fileSet.has(filename),
            `Album "${album.slug}" photoMeta references missing file "${filename}"`,
          ).toBe(true);
        }
      }
    }
  });
});

describe('Media asset hygiene', () => {
  it('enforces supported formats, no spaces in filenames, and <= 15 MB per image', () => {
    const files = walkFiles(ASSETS_DIR);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const rel = path.relative(ASSETS_DIR, file);
      const basename = path.basename(file);
      expect(
        SUPPORTED_IMAGE_RE.test(basename),
        `Unsupported file format in src/assets/${rel}`,
      ).toBe(true);
      expect(
        basename.includes(' '),
        `Filename must not contain spaces: src/assets/${rel}`,
      ).toBe(false);

      const size = fs.statSync(file).size;
      expect(
        size,
        `Image exceeds 15 MB limit (${(size / 1024 / 1024).toFixed(1)} MB): src/assets/${rel}`,
      ).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
    }
  });
});

describe('Helper utilities', () => {
  it('normalizes YAML and Pages CMS asset paths consistently', () => {
    expect(normalizeAssetPath('/cabinet/ryan.jpg')).toBe('cabinet/ryan.jpg');
    expect(normalizeAssetPath('src/assets/cabinet/ryan.jpg')).toBe('cabinet/ryan.jpg');
    expect(normalizeAssetPath('/src/assets/cabinet/ryan.jpg')).toBe('cabinet/ryan.jpg');
    expect(normalizeAssetPath('cabinet/ryan.jpg')).toBe('cabinet/ryan.jpg');
  });

  it('computes years active from foundedYear', () => {
    expect(getYearsActive(2004, 2026)).toBe(22);
    expect(getYearsActive(2004, 2004)).toBe(1);
  });
});
