import { NextResponse } from "next/server";
import { connection } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { invalidateContentCache } from "@/lib/data";
import { getSiteConfig, updateSiteConfig } from "@/lib/db";
import type { ServiceItem, SiteConfig } from "@/lib/types";

export async function GET() {
  await connection();
  try {
    const siteConfig = await getSiteConfig();
    return NextResponse.json({ siteConfig });
  } catch {
    return NextResponse.json(
      { error: "Failed to load site settings." },
      { status: 500 }
    );
  }
}

async function handleUpdate(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Partial<SiteConfig> | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const patch: Partial<SiteConfig> = {};
    const stringFields = [
      "companyName",
      "tagline",
      "heroEyebrow",
      "heroTitle",
      "heroSubtitle",
      "heroPrimaryCtaLabel",
      "heroSecondaryCtaLabel",
      "aboutHeading",
      "aboutBody",
      "contactEmail",
      "location",
      "availability",
      "footerNote",
    ] as const;

    for (const field of stringFields) {
      if (typeof body[field] === "string") {
        patch[field] = body[field].trim();
      }
    }

    if (body.socials && typeof body.socials === "object") {
      patch.socials = {
        github:
          typeof body.socials.github === "string"
            ? body.socials.github.trim()
            : undefined,
        linkedin:
          typeof body.socials.linkedin === "string"
            ? body.socials.linkedin.trim()
            : undefined,
        instagram:
          typeof body.socials.instagram === "string"
            ? body.socials.instagram.trim()
            : undefined,
        dribbble:
          typeof body.socials.dribbble === "string"
            ? body.socials.dribbble.trim()
            : undefined,
      };
    }

    if (Array.isArray(body.services)) {
      patch.services = body.services
        .filter(
          (item): item is ServiceItem =>
            Boolean(item) &&
            typeof item.title === "string" &&
            typeof item.description === "string"
        )
        .map((item, idx) => ({
          id:
            typeof item.id === "string" && item.id.trim()
              ? item.id.trim()
              : `svc-${String(idx + 1).padStart(2, "0")}`,
          number:
            typeof item.number === "string" && item.number.trim()
              ? item.number.trim()
              : String(idx + 1).padStart(2, "0"),
          title: item.title.trim(),
          description: item.description.trim(),
        }));
    }

    const siteConfig = await updateSiteConfig(patch);

    invalidateContentCache(
      ["db", "settings"],
      ["/", "/portfolio", "/blog"]
    );

    return NextResponse.json({ siteConfig });
  } catch {
    return NextResponse.json(
      { error: "Failed to update site settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return handleUpdate(request);
}

export async function PATCH(request: Request) {
  return handleUpdate(request);
}
