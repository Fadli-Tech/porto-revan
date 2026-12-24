import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  roleTitle: text("role_title").notNull(),
  awardBadge: text("award_badge").notNull(),
  availabilityText: text("availability_text").notNull(),
  heroBio: text("hero_bio").notNull(),
  socialProofText: text("social_proof_text").notNull(),
  portraitUrl: text("portrait_url").notNull(),
  introGreeting: text("intro_greeting").notNull(),
  introStatement: text("intro_statement").notNull(),
  aboutHeading: text("about_heading").notNull(),
  aboutMutedYear: text("about_muted_year").notNull(),
  aboutBio: text("about_bio").notNull(),
  ctaHeading: text("cta_heading").notNull(),
  ctaSubtext: text("cta_subtext").notNull(),
  contactEmail: text("contact_email").notNull(),
  socials: jsonb("socials")
    .$type<{ x: string; linkedin: string; instagram: string }>()
    .notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  thumbnailUrl: text("thumbnail_url").notNull().default(""),
  livePreviewUrl: text("live_preview_url").notNull().default(""),
  featuredInCollage: boolean("featured_in_collage").notNull().default(false),
  year: text("year").notNull(),
  client: text("client"),
  accentColor: text("accent_color"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const experiences = pgTable("experiences", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  company: text("company").notNull(),
  period: text("period").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const testimonials = pgTable("testimonials", {
  id: text("id").primaryKey(),
  quote: text("quote").notNull(),
  author: text("author").notNull(),
  role: text("role").notNull(),
  avatarUrl: text("avatar_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});
