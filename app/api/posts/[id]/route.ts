import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { invalidateContentCache } from "@/lib/data";
import { deletePost, getPostByIdOrSlug, updatePost } from "@/lib/db";
import type { BlogPostInput } from "@/lib/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const session = await requireAdminSession();

  try {
    const post = await getPostByIdOrSlug(id);
    if (!post || (!post.published && !session)) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch post." },
      { status: 500 }
    );
  }
}

async function handleUpdate(request: Request, { params }: RouteParams) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = (await request.json().catch(() => null)) as Partial<BlogPostInput> | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const patch: Partial<BlogPostInput> = {};
    if (typeof body.title === "string") patch.title = body.title;
    if (typeof body.slug === "string") patch.slug = body.slug;
    if (typeof body.excerpt === "string") patch.excerpt = body.excerpt;
    if (typeof body.content === "string") patch.content = body.content;
    if (typeof body.coverImage === "string") patch.coverImage = body.coverImage;
    if (typeof body.author === "string") patch.author = body.author;
    if (Array.isArray(body.tags)) {
      patch.tags = body.tags.filter((t): t is string => typeof t === "string");
    }
    if (typeof body.publishedAt === "string") patch.publishedAt = body.publishedAt;
    if (typeof body.readingTime === "string") patch.readingTime = body.readingTime;
    if (typeof body.published === "boolean") patch.published = body.published;

    const result = await updatePost(id, patch);
    if (!result) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    invalidateContentCache(
      [
        "db",
        "posts",
        `post:${result.previous.slug}`,
        `post:${result.updated.slug}`,
      ],
      [
        "/",
        "/blog",
        `/blog/${result.previous.slug}`,
        `/blog/${result.updated.slug}`,
      ]
    );

    return NextResponse.json({ post: result.updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update post." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteParams) {
  return handleUpdate(request, context);
}

export async function PUT(request: Request, context: RouteParams) {
  return handleUpdate(request, context);
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const removed = await deletePost(id);
    if (!removed) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    invalidateContentCache(
      ["db", "posts", `post:${removed.slug}`],
      ["/", "/blog", `/blog/${removed.slug}`]
    );

    return NextResponse.json({ deleted: true, id: removed.id });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete post." },
      { status: 500 }
    );
  }
}
