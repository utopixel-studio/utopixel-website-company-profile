import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { invalidateContentCache } from "@/lib/data";
import { createPost, getPosts } from "@/lib/db";
import type { BlogPostInput } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const includeDrafts = searchParams.get("includeDrafts") === "true";
  const tag = searchParams.get("tag") ?? undefined;
  const session = includeDrafts ? await requireAdminSession() : null;

  if (includeDrafts && !session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const posts = await getPosts({
      publishedOnly: !includeDrafts,
      tag,
    });
    return NextResponse.json({ posts });
  } catch {
    return NextResponse.json(
      { error: "Failed to load posts." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Partial<BlogPostInput> | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      typeof body.excerpt !== "string" ||
      !body.excerpt.trim() ||
      typeof body.content !== "string" ||
      !body.content.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: title, excerpt, and content are required.",
        },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string")
      : [];

    const created = await createPost({
      title: body.title,
      slug: typeof body.slug === "string" ? body.slug : undefined,
      excerpt: body.excerpt,
      content: body.content,
      coverImage:
        typeof body.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage
          : "/images/blog-bauhaus.svg",
      author: typeof body.author === "string" ? body.author : undefined,
      tags,
      publishedAt:
        typeof body.publishedAt === "string" ? body.publishedAt : undefined,
      readingTime:
        typeof body.readingTime === "string" ? body.readingTime : undefined,
      published: body.published ?? true,
    });

    invalidateContentCache(
      ["db", "posts", `post:${created.slug}`],
      ["/", "/blog", `/blog/${created.slug}`]
    );

    return NextResponse.json({ post: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create post." },
      { status: 500 }
    );
  }
}
