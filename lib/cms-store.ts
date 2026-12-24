import fs from "fs/promises";
import path from "path";
import { asc, eq } from "drizzle-orm";
import type { CmsData } from "./cms-types";
import {
  experiences,
  getDb,
  projects,
  siteSettings,
  testimonials,
} from "./db";

const DATA_PATH = path.join(process.cwd(), "data", "cms.json");

async function readJsonFallback(): Promise<CmsData> {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw) as CmsData;
}

async function writeJsonFallback(data: CmsData): Promise<CmsData> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
  return data;
}

async function writeCmsToDb(
  db: NonNullable<ReturnType<typeof getDb>>,
  data: CmsData
): Promise<CmsData> {
  await db.transaction(async (tx) => {
    await tx
      .insert(siteSettings)
      .values({
        id: 1,
        name: data.settings.name,
        shortName: data.settings.shortName,
        roleTitle: data.settings.roleTitle,
        awardBadge: data.settings.awardBadge,
        availabilityText: data.settings.availabilityText,
        heroBio: data.settings.heroBio,
        socialProofText: data.settings.socialProofText,
        portraitUrl: data.settings.portraitUrl,
        introGreeting: data.settings.introGreeting,
        introStatement: data.settings.introStatement,
        aboutHeading: data.settings.aboutHeading,
        aboutMutedYear: data.settings.aboutMutedYear,
        aboutBio: data.settings.aboutBio,
        ctaHeading: data.settings.ctaHeading,
        ctaSubtext: data.settings.ctaSubtext,
        contactEmail: data.settings.contactEmail,
        socials: data.settings.socials,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: {
          name: data.settings.name,
          shortName: data.settings.shortName,
          roleTitle: data.settings.roleTitle,
          awardBadge: data.settings.awardBadge,
          availabilityText: data.settings.availabilityText,
          heroBio: data.settings.heroBio,
          socialProofText: data.settings.socialProofText,
          portraitUrl: data.settings.portraitUrl,
          introGreeting: data.settings.introGreeting,
          introStatement: data.settings.introStatement,
          aboutHeading: data.settings.aboutHeading,
          aboutMutedYear: data.settings.aboutMutedYear,
          aboutBio: data.settings.aboutBio,
          ctaHeading: data.settings.ctaHeading,
          ctaSubtext: data.settings.ctaSubtext,
          contactEmail: data.settings.contactEmail,
          socials: data.settings.socials,
          updatedAt: new Date(),
        },
      });

    await tx.delete(projects);
    if (data.projects.length > 0) {
      await tx.insert(projects).values(
        data.projects.map((p, idx) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          description: p.description,
          tags: p.tags,
          thumbnailUrl: p.thumbnailUrl ?? "",
          livePreviewUrl: p.livePreviewUrl ?? "",
          featuredInCollage: Boolean(p.featuredInCollage),
          year: p.year,
          client: p.client ?? null,
          accentColor: p.accentColor ?? null,
          sortOrder: idx,
        }))
      );
    }

    await tx.delete(experiences);
    if (data.experiences.length > 0) {
      await tx.insert(experiences).values(
        data.experiences.map((e, idx) => ({
          id: e.id,
          role: e.role,
          company: e.company,
          period: e.period,
          sortOrder: idx,
        }))
      );
    }

    await tx.delete(testimonials);
    if (data.testimonials.length > 0) {
      await tx.insert(testimonials).values(
        data.testimonials.map((t, idx) => ({
          id: t.id,
          quote: t.quote,
          author: t.author,
          role: t.role,
          avatarUrl: t.avatarUrl ?? null,
          sortOrder: idx,
        }))
      );
    }
  });

  return data;
}

export async function readCmsData(): Promise<CmsData> {
  const db = getDb();
  if (!db) {
    return readJsonFallback();
  }

  const [settingsRows, projectRows, experienceRows, testimonialRows] =
    await Promise.all([
      db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1),
      db.select().from(projects).orderBy(asc(projects.sortOrder)),
      db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
      db.select().from(testimonials).orderBy(asc(testimonials.sortOrder)),
    ]);

  // Auto-seed fresh PostgreSQL database from data/cms.json on first read
  if (settingsRows.length === 0) {
    const seedData = await readJsonFallback();
    await writeCmsToDb(db, seedData);
    return seedData;
  }

  const s = settingsRows[0];

  return {
    settings: {
      name: s.name,
      shortName: s.shortName,
      roleTitle: s.roleTitle,
      awardBadge: s.awardBadge,
      availabilityText: s.availabilityText,
      heroBio: s.heroBio,
      socialProofText: s.socialProofText,
      portraitUrl: s.portraitUrl,
      introGreeting: s.introGreeting,
      introStatement: s.introStatement,
      aboutHeading: s.aboutHeading,
      aboutMutedYear: s.aboutMutedYear,
      aboutBio: s.aboutBio,
      ctaHeading: s.ctaHeading,
      ctaSubtext: s.ctaSubtext,
      contactEmail: s.contactEmail,
      socials: s.socials,
    },
    projects: projectRows.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      description: p.description,
      tags: p.tags,
      thumbnailUrl: p.thumbnailUrl,
      livePreviewUrl: p.livePreviewUrl,
      featuredInCollage: p.featuredInCollage,
      year: p.year,
      client: p.client ?? undefined,
      accentColor: p.accentColor ?? undefined,
    })),
    experiences: experienceRows.map((e) => ({
      id: e.id,
      role: e.role,
      company: e.company,
      period: e.period,
    })),
    testimonials: testimonialRows.map((t) => ({
      id: t.id,
      quote: t.quote,
      author: t.author,
      role: t.role,
      avatarUrl: t.avatarUrl ?? undefined,
    })),
  };
}

export async function writeCmsData(data: CmsData): Promise<CmsData> {
  const db = getDb();
  if (!db) {
    return writeJsonFallback(data);
  }

  return writeCmsToDb(db, data);
}
