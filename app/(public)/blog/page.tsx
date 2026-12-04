import React from "react";
import type { Metadata } from "next";
import { BlogList } from "@/components/BlogList";
import { getCachedPublishedPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Devlog",
  description:
    "Devlogs and engineering notes from Utopixel Studio on building independent apps, indie games, and tactile UI systems.",
};

export default async function BlogPage() {
  const posts = await getCachedPublishedPosts();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 md:py-20 space-y-10">
      <div className="border-b border-sandstone-line pb-8 space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
          02 / Studio Devlog
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-charcoal-ink">
          Devlogs & Perspectives
        </h1>
        <p className="text-base md:text-lg text-warm-stone max-w-2xl">
          Behind-the-scenes notes on indie game design, local-first software
          architecture, and the tools we build for ourselves.
        </p>
      </div>

      <BlogList posts={posts} />
    </div>
  );
}
