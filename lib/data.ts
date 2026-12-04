import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import {
  getPostByIdOrSlug,
  getPosts,
  getProjectByIdOrSlug,
  getProjects,
  getSiteConfig,
} from "./db";
import type { BlogPost, Project, SiteConfig } from "./types";

export async function getCachedSiteConfig(): Promise<SiteConfig> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "settings");
  return getSiteConfig();
}

export async function getCachedPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "projects");
  return getProjects({ publishedOnly: true });
}

export async function getCachedFeaturedProjects(
  limit = 4
): Promise<Project[]> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "projects");
  const featured = await getProjects({ publishedOnly: true, featuredOnly: true });
  if (featured.length > 0) {
    return featured.slice(0, limit);
  }
  const all = await getProjects({ publishedOnly: true });
  return all.slice(0, limit);
}

export async function getCachedProjectBySlug(
  slug: string
): Promise<Project | null> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "projects", `project:${slug}`);
  const project = await getProjectByIdOrSlug(slug);
  if (!project || !project.published) {
    return null;
  }
  return project;
}

export async function getCachedPublishedPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "posts");
  return getPosts({ publishedOnly: true });
}

export async function getCachedLatestPosts(limit = 3): Promise<BlogPost[]> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "posts");
  const posts = await getPosts({ publishedOnly: true });
  return posts.slice(0, limit);
}

export async function getCachedPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  "use cache";
  cacheLife("max");
  cacheTag("db", "posts", `post:${slug}`);
  const post = await getPostByIdOrSlug(slug);
  if (!post || !post.published) {
    return null;
  }
  return post;
}

export function invalidateContentCache(tags: string[], paths: string[] = []): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const p of paths) {
    revalidatePath(p);
  }
}
