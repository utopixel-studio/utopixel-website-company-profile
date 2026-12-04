export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  companyName: string;
  tagline: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  aboutHeading: string;
  aboutBody: string;
  services: ServiceItem[];
  contactEmail: string;
  location: string;
  availability: string;
  socials: {
    github?: string;
    linkedin?: string;
    instagram?: string;
    dribbble?: string;
  };
  footerNote: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  date: string;
  summary: string;
  description: string;
  tags: string[];
  coverImage: string;
  liveUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  tags: string[];
  publishedAt: string;
  readingTime: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  siteConfig: SiteConfig;
  projects: Project[];
  posts: BlogPost[];
}

export type ProjectInput = {
  title: string;
  slug?: string;
  client?: string;
  category: string;
  year?: string;
  date?: string;
  summary: string;
  description: string;
  tags: string[];
  coverImage: string;
  liveUrl?: string;
  featured?: boolean;
  published?: boolean;
};

export type BlogPostInput = {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author?: string;
  tags: string[];
  publishedAt?: string;
  readingTime?: string;
  published?: boolean;
};
