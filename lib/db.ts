import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type {
  BlogPost,
  BlogPostInput,
  DatabaseSchema,
  Project,
  ProjectInput,
  SiteConfig,
} from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || `item-${crypto.randomUUID().slice(0, 8)}`;
}

export function ensureUniqueSlug(
  existingSlugs: string[],
  desired: string
): string {
  const base = slugify(desired);
  if (!existingSlugs.includes(base)) {
    return base;
  }
  let counter = 2;
  while (existingSlugs.includes(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function estimateReadingTime(markdown: string): string {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\-\[\]()!]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export async function readDatabase(): Promise<DatabaseSchema> {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw) as DatabaseSchema;
}

async function writeDatabase(db: DatabaseSchema): Promise<void> {
  const dir = path.dirname(DB_PATH);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(
    dir,
    `.db-${process.pid}-${crypto.randomUUID()}.tmp.json`
  );
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2) + "\n", "utf-8");
  await fs.rename(tempPath, DB_PATH);
}

// --- Site Settings ---

export async function getSiteConfig(): Promise<SiteConfig> {
  const db = await readDatabase();
  return db.siteConfig;
}

export async function updateSiteConfig(
  patch: Partial<SiteConfig>
): Promise<SiteConfig> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const updated: SiteConfig = {
      ...db.siteConfig,
      ...patch,
      socials: {
        ...db.siteConfig.socials,
        ...(patch.socials ?? {}),
      },
      services: patch.services ?? db.siteConfig.services,
    };
    db.siteConfig = updated;
    await writeDatabase(db);
    return updated;
  });
}

// --- Projects ---

export async function getProjects(options?: {
  publishedOnly?: boolean;
  featuredOnly?: boolean;
  category?: string;
}): Promise<Project[]> {
  const db = await readDatabase();
  let items = [...db.projects];

  if (options?.publishedOnly) {
    items = items.filter((p) => p.published);
  }
  if (options?.featuredOnly) {
    items = items.filter((p) => p.featured);
  }
  if (options?.category && options.category !== "All") {
    items = items.filter(
      (p) => p.category.toLowerCase() === options.category!.toLowerCase()
    );
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getProjectByIdOrSlug(
  idOrSlug: string
): Promise<Project | null> {
  const db = await readDatabase();
  return (
    db.projects.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null
  );
}

export async function createProject(input: ProjectInput): Promise<Project> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const existingSlugs = db.projects.map((p) => p.slug);
    const slug = ensureUniqueSlug(existingSlugs, input.slug || input.title);

    const project: Project = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: input.title.trim(),
      client: input.client?.trim() || "Utopixel Original",
      category: input.category.trim(),
      year: input.year?.trim() || today.slice(0, 4),
      date: input.date?.trim() || today,
      summary: input.summary.trim(),
      description: input.description.trim(),
      tags: input.tags.map((t) => t.trim()).filter(Boolean),
      coverImage: input.coverImage.trim() || "/images/project-kinetik.svg",
      liveUrl: input.liveUrl?.trim() || undefined,
      featured: Boolean(input.featured),
      published: input.published ?? true,
      createdAt: now,
      updatedAt: now,
    };

    db.projects.unshift(project);
    await writeDatabase(db);
    return project;
  });
}

export async function updateProject(
  id: string,
  patch: Partial<ProjectInput>
): Promise<{ previous: Project; updated: Project } | null> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const index = db.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const previous = db.projects[index];
    const otherSlugs = db.projects
      .filter((p) => p.id !== id)
      .map((p) => p.slug);

    const nextSlug =
      patch.slug !== undefined && patch.slug.trim() !== previous.slug
        ? ensureUniqueSlug(otherSlugs, patch.slug || patch.title || previous.title)
        : previous.slug;

    const updated: Project = {
      ...previous,
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
      slug: nextSlug,
      ...(patch.client !== undefined ? { client: patch.client.trim() } : {}),
      ...(patch.category !== undefined
        ? { category: patch.category.trim() }
        : {}),
      ...(patch.year !== undefined ? { year: patch.year.trim() } : {}),
      ...(patch.date !== undefined ? { date: patch.date.trim() } : {}),
      ...(patch.summary !== undefined ? { summary: patch.summary.trim() } : {}),
      ...(patch.description !== undefined
        ? { description: patch.description.trim() }
        : {}),
      ...(patch.tags !== undefined
        ? { tags: patch.tags.map((t) => t.trim()).filter(Boolean) }
        : {}),
      ...(patch.coverImage !== undefined
        ? { coverImage: patch.coverImage.trim() }
        : {}),
      ...(patch.liveUrl !== undefined
        ? { liveUrl: patch.liveUrl.trim() || undefined }
        : {}),
      ...(patch.featured !== undefined ? { featured: Boolean(patch.featured) } : {}),
      ...(patch.published !== undefined
        ? { published: Boolean(patch.published) }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    db.projects[index] = updated;
    await writeDatabase(db);
    return { previous, updated };
  });
}

export async function deleteProject(id: string): Promise<Project | null> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const index = db.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const [removed] = db.projects.splice(index, 1);
    await writeDatabase(db);
    return removed;
  });
}

// --- Blog Posts ---

export async function getPosts(options?: {
  publishedOnly?: boolean;
  tag?: string;
}): Promise<BlogPost[]> {
  const db = await readDatabase();
  let items = [...db.posts];

  if (options?.publishedOnly) {
    items = items.filter((p) => p.published);
  }
  if (options?.tag && options.tag !== "All") {
    items = items.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === options.tag!.toLowerCase())
    );
  }

  return items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPostByIdOrSlug(
  idOrSlug: string
): Promise<BlogPost | null> {
  const db = await readDatabase();
  return db.posts.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
}

export async function createPost(input: BlogPostInput): Promise<BlogPost> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const existingSlugs = db.posts.map((p) => p.slug);
    const slug = ensureUniqueSlug(existingSlugs, input.slug || input.title);
    const content = input.content.trim();

    const post: BlogPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: input.title.trim(),
      excerpt: input.excerpt.trim(),
      content,
      coverImage: input.coverImage.trim() || "/images/blog-bauhaus.svg",
      author: input.author?.trim() || "Utopixel Editorial",
      tags: input.tags.map((t) => t.trim()).filter(Boolean),
      publishedAt: input.publishedAt?.trim() || today,
      readingTime: input.readingTime?.trim() || estimateReadingTime(content),
      published: input.published ?? true,
      createdAt: now,
      updatedAt: now,
    };

    db.posts.unshift(post);
    await writeDatabase(db);
    return post;
  });
}

export async function updatePost(
  id: string,
  patch: Partial<BlogPostInput>
): Promise<{ previous: BlogPost; updated: BlogPost } | null> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const index = db.posts.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const previous = db.posts[index];
    const otherSlugs = db.posts
      .filter((p) => p.id !== id)
      .map((p) => p.slug);

    const nextSlug =
      patch.slug !== undefined && patch.slug.trim() !== previous.slug
        ? ensureUniqueSlug(otherSlugs, patch.slug || patch.title || previous.title)
        : previous.slug;

    const nextContent =
      patch.content !== undefined ? patch.content.trim() : previous.content;

    const updated: BlogPost = {
      ...previous,
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
      slug: nextSlug,
      ...(patch.excerpt !== undefined ? { excerpt: patch.excerpt.trim() } : {}),
      content: nextContent,
      ...(patch.coverImage !== undefined
        ? { coverImage: patch.coverImage.trim() }
        : {}),
      ...(patch.author !== undefined ? { author: patch.author.trim() } : {}),
      ...(patch.tags !== undefined
        ? { tags: patch.tags.map((t) => t.trim()).filter(Boolean) }
        : {}),
      ...(patch.publishedAt !== undefined
        ? { publishedAt: patch.publishedAt.trim() }
        : {}),
      readingTime:
        patch.readingTime?.trim() ||
        (patch.content !== undefined
          ? estimateReadingTime(nextContent)
          : previous.readingTime),
      ...(patch.published !== undefined
        ? { published: Boolean(patch.published) }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    db.posts[index] = updated;
    await writeDatabase(db);
    return { previous, updated };
  });
}

export async function deletePost(id: string): Promise<BlogPost | null> {
  return enqueueWrite(async () => {
    const db = await readDatabase();
    const index = db.posts.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const [removed] = db.posts.splice(index, 1);
    await writeDatabase(db);
    return removed;
  });
}
