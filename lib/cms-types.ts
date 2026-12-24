export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  tags: string[];
  thumbnailUrl: string;
  livePreviewUrl: string;
  featuredInCollage: boolean;
  year: string;
  client?: string;
  accentColor?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  avatarUrl?: string;
}

export interface SiteSettings {
  name: string;
  shortName: string;
  roleTitle: string;
  awardBadge: string;
  availabilityText: string;
  heroBio: string;
  socialProofText: string;
  portraitUrl: string;
  introGreeting: string;
  introStatement: string;
  aboutHeading: string;
  aboutMutedYear: string;
  aboutBio: string;
  ctaHeading: string;
  ctaSubtext: string;
  contactEmail: string;
  socials: {
    x: string;
    linkedin: string;
    instagram: string;
    github?: string;
    tiktok?: string;
  };
}

export interface CmsData {
  settings: SiteSettings;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  testimonials: TestimonialItem[];
}
