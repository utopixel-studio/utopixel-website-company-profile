import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  getCachedProjectBySlug,
  getCachedPublishedProjects,
} from "@/lib/data";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { MediaImage } from "@/components/MediaImage";

export async function generateStaticParams() {
  const projects = await getCachedPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getCachedProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.title,
    description: project.summary,
  };
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getCachedProjectBySlug(slug),
    getCachedPublishedProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const relatedProjects = allProjects
    .filter((item) => item.id !== project.id)
    .slice(0, 2);

  return (
    <article className="mx-auto max-w-5xl px-5 sm:px-8 py-12 md:py-16 space-y-12">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-warm-stone hover:text-bauhaus-cobalt transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Releases</span>
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-6 border-b border-sandstone-line pb-10">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-widest text-bauhaus-cobalt">
          <span className="w-2 h-2 bg-bauhaus-cobalt inline-block" />
          <span>{project.category}</span>
          <span className="text-warm-stone">/</span>
          <span className="text-warm-stone">{project.year}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-charcoal-ink">
          {project.title}
        </h1>

        <p className="text-lg md:text-xl leading-relaxed text-charcoal-ink/80 max-w-3xl">
          {project.summary}
        </p>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-4 bg-pure-white border border-sandstone-line p-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone mb-1">
              Platform
            </p>
            <p className="text-sm font-medium text-charcoal-ink">
              {project.client}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone mb-1">
              Category
            </p>
            <p className="text-sm font-medium text-charcoal-ink">
              {project.category}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone mb-1">
              Released
            </p>
            <p className="text-sm font-medium text-charcoal-ink">
              {project.date}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-warm-stone mb-1">
              Launch / Play
            </p>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-bauhaus-cobalt hover:underline"
              >
                <span>Open Release</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-sm text-warm-stone">In Development</span>
            )}
          </div>
        </div>

        {/* Tech Stack Tags */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-warm-stone mr-1">
            Stack:
          </span>
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono bg-pure-white border border-sandstone-line px-2.5 py-1 text-charcoal-ink"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Cover Image */}
      <div className="border border-sandstone-line bg-pure-white overflow-hidden">
        <div className="aspect-[16/10] w-full">
          <MediaImage
            src={project.coverImage}
            alt={project.title}
            fallbackLabel={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Case Study Markdown */}
      <div className="bg-pure-white border border-sandstone-line p-7 sm:p-10 md:p-12">
        <MarkdownRenderer content={project.description} />
      </div>

      {/* Related Work */}
      {relatedProjects.length > 0 && (
        <section className="pt-6 border-t border-sandstone-line space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-charcoal-ink">
              More Releases
            </h2>
            <Link
              href="/portfolio"
              className="text-xs font-mono uppercase tracking-wider text-bauhaus-cobalt hover:underline"
            >
              All Releases →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {relatedProjects.map((item) => (
              <Link
                key={item.id}
                href={`/portfolio/${item.slug}`}
                className="group bg-pure-white border border-sandstone-line hover:border-bauhaus-cobalt p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-warm-stone">
                    {item.category} · {item.year}
                  </p>
                  <p className="font-display text-lg font-bold text-charcoal-ink group-hover:text-bauhaus-cobalt transition-colors">
                    {item.title}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-bauhaus-cobalt shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function ProjectDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 py-14 space-y-8 animate-pulse">
      <div className="h-4 w-32 bg-sandstone-line" />
      <div className="h-12 w-3/4 bg-sandstone-line" />
      <div className="aspect-[16/10] w-full bg-pure-white border border-sandstone-line" />
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
