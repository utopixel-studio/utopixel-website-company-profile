"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import type { Project } from "@/lib/types";
import { MediaImage } from "./MediaImage";

export function PortfolioGrid({ projects }: { projects: Project[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const tags = useMemo(() => {
    const allTags = projects.flatMap((p) => p.tags);
    return ["All", ...Array.from(new Set(allTags))];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const catMatch =
        selectedCategory === "All" || project.category === selectedCategory;
      const tagMatch =
        selectedTag === "All" || project.tags.includes(selectedTag);
      return catMatch && tagMatch;
    });
  }, [projects, selectedCategory, selectedTag]);

  const hasActiveFilters = selectedCategory !== "All" || selectedTag !== "All";

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="bg-pure-white border border-sandstone-line p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-warm-stone mr-2">
              Category
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-bauhaus-cobalt text-pure-white border-bauhaus-cobalt"
                      : "bg-paper-sand/60 text-charcoal-ink border-sandstone-line hover:border-charcoal-ink"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-warm-stone">
            <span>
              {filtered.length} {filtered.length === 1 ? "release" : "releases"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedTag("All");
                }}
                className="inline-flex items-center gap-1 text-bauhaus-cobalt hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-sandstone-line flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-warm-stone mr-2">
            Stack / Tag
          </span>
          {tags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 text-xs font-mono transition-colors border cursor-pointer ${
                  active
                    ? "bg-charcoal-ink text-pure-white border-charcoal-ink"
                    : "bg-pure-white text-warm-stone border-sandstone-line hover:text-charcoal-ink hover:border-charcoal-ink"
                }`}
              >
                {tag === "All" ? "All Tags" : `#${tag}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <div className="bg-pure-white border border-sandstone-line p-12 text-center space-y-4">
          <p className="font-display text-xl font-semibold text-charcoal-ink">
            No matching releases found
          </p>
          <p className="text-sm text-warm-stone">
            Try clearing the active category or tag filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedTag("All");
            }}
            className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-4 py-2.5 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((project) => (
            <Link
              key={project.id}
              href={`/portfolio/${project.slug}`}
              className="group bg-pure-white border border-sandstone-line hover:border-bauhaus-cobalt transition-colors flex flex-col"
            >
              <div className="aspect-[3/2] w-full overflow-hidden border-b border-sandstone-line bg-paper-sand">
                <MediaImage
                  src={project.coverImage}
                  alt={project.title}
                  fallbackLabel={project.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs font-mono uppercase tracking-wider text-warm-stone">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-bauhaus-cobalt inline-block" />
                      {project.category}
                    </span>
                    <span>{project.year}</span>
                  </div>

                  <h2 className="font-display text-2xl font-bold tracking-tight text-charcoal-ink group-hover:text-bauhaus-cobalt transition-colors">
                    {project.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-warm-stone line-clamp-2">
                    {project.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-sandstone-line flex items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-mono bg-paper-sand text-charcoal-ink/80 px-2 py-0.5 border border-sandstone-line"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-bauhaus-cobalt shrink-0">
                    View Release
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
