import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import type { ZodTypeAny, z } from 'zod';
import {
  AlumniSchema,
  AnnouncementsSchema,
  CabinetSchema,
  FaqSchema,
  GallerySchema,
  HistorySchema,
  RecruitmentSchema,
  ResultsSchema,
  SiteSchema,
  SponsorsSchema,
} from './schemas';

const CONTENT_DIR = path.resolve(process.cwd(), 'src/content');

export function loadYamlFile<T extends ZodTypeAny>(filename: string, schema: T): z.infer<T> {
  const fullPath = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing content file: src/content/${filename}`);
  }
  const raw = fs.readFileSync(fullPath, 'utf-8');
  const parsed = yaml.load(raw);
  const result = schema.safeParse(parsed);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `  - ${i.path.join('.') || '<root>'}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid content in src/content/${filename}:\n${details}`);
  }
  return result.data;
}

export const getSiteContent = () => loadYamlFile('site.yaml', SiteSchema);
export const getAnnouncementsContent = () => loadYamlFile('announcements.yaml', AnnouncementsSchema);
export const getCabinetContent = () => loadYamlFile('cabinet.yaml', CabinetSchema);
export const getHistoryContent = () => loadYamlFile('history.yaml', HistorySchema);
export const getResultsContent = () => loadYamlFile('results.yaml', ResultsSchema);
export const getAlumniContent = () => loadYamlFile('alumni.yaml', AlumniSchema);
export const getRecruitmentContent = () => loadYamlFile('recruitment.yaml', RecruitmentSchema);
export const getFaqContent = () => loadYamlFile('faq.yaml', FaqSchema);
export const getSponsorsContent = () => loadYamlFile('sponsors.yaml', SponsorsSchema);

export function getGalleryContent() {
  const gallery = loadYamlFile('gallery.yaml', GallerySchema);
  // Sort albums newest-first by YYYY-MM date (stable tie-breaker by title)
  return {
    ...gallery,
    albums: [...gallery.albums].sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function getYearsActive(foundedYear: number, referenceYear = new Date().getFullYear()): number {
  return Math.max(1, referenceYear - foundedYear);
}
