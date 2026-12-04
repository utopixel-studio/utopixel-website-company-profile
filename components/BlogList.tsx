"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { MediaImage } from "./MediaImage";

export function BlogList({ posts }: { posts: BlogPost[] }) {
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const tags = useMemo(() => {
    const unique = Array.from(new Set(posts.flatMap((post) => post.tags)));
    return ["All", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    if (selectedTag === "All") return posts;
    return posts.filter((post) => post.tags.includes(selectedTag));
  }, [posts, selectedTag]);

  return (
    <div className="space-y-8">
      {/* Tag Filter Strip */}
      <div className="bg-pure-white border border-sandstone-line p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-warm-stone mr-2">
            Topic
          </span>
          {tags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                  active
                    ? "bg-bauhaus-cobalt text-pure-white border-bauhaus-cobalt"
                    : "bg-paper-sand/60 text-charcoal-ink border-sandstone-line hover:border-charcoal-ink"
                }`}
              >
                {tag === "All" ? "All Articles" : tag}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-warm-stone">
          {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        </span>
      </div>

      {/* Articles List */}
      {filtered.length === 0 ? (
        <div className="bg-pure-white border border-sandstone-line p-12 text-center">
          <p className="font-display text-xl font-semibold text-charcoal-ink">
            No articles match that topic yet
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {filtered.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group bg-pure-white border border-sandstone-line hover:border-bauhaus-cobalt transition-colors flex flex-col"
            >
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-sandstone-line bg-paper-sand">
                <MediaImage
                  src={post.coverImage}
                  alt={post.title}
                  fallbackLabel={post.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-warm-stone">
                    <span>{post.publishedAt}</span>
                    <span>{post.readingTime}</span>
                  </div>

                  <h2 className="font-display text-xl font-bold tracking-tight text-charcoal-ink group-hover:text-bauhaus-cobalt transition-colors leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-warm-stone line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-sandstone-line flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-charcoal-ink/80 truncate">
                    {post.author}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-bauhaus-cobalt shrink-0">
                    Read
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
