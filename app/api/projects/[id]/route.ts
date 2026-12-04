import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { invalidateContentCache } from "@/lib/data";
import {
  deleteProject,
  getProjectByIdOrSlug,
  updateProject,
} from "@/lib/db";
import type { ProjectInput } from "@/lib/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const session = await requireAdminSession();

  try {
    const project = await getProjectByIdOrSlug(id);
    if (!project || (!project.published && !session)) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json({ project });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch project." },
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
    const body = (await request.json().catch(() => null)) as Partial<ProjectInput> | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const patch: Partial<ProjectInput> = {};
    if (typeof body.title === "string") patch.title = body.title;
    if (typeof body.slug === "string") patch.slug = body.slug;
    if (typeof body.client === "string") patch.client = body.client;
    if (typeof body.category === "string") patch.category = body.category;
    if (typeof body.year === "string") patch.year = body.year;
    if (typeof body.date === "string") patch.date = body.date;
    if (typeof body.summary === "string") patch.summary = body.summary;
    if (typeof body.description === "string") patch.description = body.description;
    if (Array.isArray(body.tags)) {
      patch.tags = body.tags.filter((t): t is string => typeof t === "string");
    }
    if (typeof body.coverImage === "string") patch.coverImage = body.coverImage;
    if (typeof body.liveUrl === "string") patch.liveUrl = body.liveUrl;
    if (typeof body.featured === "boolean") patch.featured = body.featured;
    if (typeof body.published === "boolean") patch.published = body.published;

    const result = await updateProject(id, patch);
    if (!result) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    invalidateContentCache(
      [
        "db",
        "projects",
        `project:${result.previous.slug}`,
        `project:${result.updated.slug}`,
      ],
      [
        "/",
        "/portfolio",
        `/portfolio/${result.previous.slug}`,
        `/portfolio/${result.updated.slug}`,
      ]
    );

    return NextResponse.json({ project: result.updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update project." },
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
    const removed = await deleteProject(id);
    if (!removed) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    invalidateContentCache(
      ["db", "projects", `project:${removed.slug}`],
      ["/", "/portfolio", `/portfolio/${removed.slug}`]
    );

    return NextResponse.json({ deleted: true, id: removed.id });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}
