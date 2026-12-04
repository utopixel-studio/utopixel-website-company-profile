import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { invalidateContentCache } from "@/lib/data";
import { createProject, getProjects } from "@/lib/db";
import type { ProjectInput } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const includeDrafts = searchParams.get("includeDrafts") === "true";
  const featuredOnly = searchParams.get("featured") === "true";
  const category = searchParams.get("category") ?? undefined;
  const session = includeDrafts ? await requireAdminSession() : null;

  if (includeDrafts && !session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const projects = await getProjects({
      publishedOnly: !includeDrafts,
      featuredOnly,
      category,
    });
    return NextResponse.json({ projects });
  } catch {
    return NextResponse.json(
      { error: "Failed to load projects." },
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
    const body = (await request.json().catch(() => null)) as Partial<ProjectInput> | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      typeof body.category !== "string" ||
      !body.category.trim() ||
      typeof body.summary !== "string" ||
      !body.summary.trim() ||
      typeof body.description !== "string" ||
      !body.description.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: title, category, summary, and description are required.",
        },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string")
      : [];

    const created = await createProject({
      title: body.title,
      slug: typeof body.slug === "string" ? body.slug : undefined,
      client: typeof body.client === "string" ? body.client : undefined,
      category: body.category,
      year: typeof body.year === "string" ? body.year : undefined,
      date: typeof body.date === "string" ? body.date : undefined,
      summary: body.summary,
      description: body.description,
      tags,
      coverImage:
        typeof body.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage
          : "/images/project-kinetik.svg",
      liveUrl: typeof body.liveUrl === "string" ? body.liveUrl : undefined,
      featured: Boolean(body.featured),
      published: body.published ?? true,
    });

    invalidateContentCache(
      ["db", "projects", `project:${created.slug}`],
      ["/", "/portfolio", `/portfolio/${created.slug}`]
    );

    return NextResponse.json({ project: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 }
    );
  }
}
