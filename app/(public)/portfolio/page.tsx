import React from "react";
import type { Metadata } from "next";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { getCachedPublishedProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Apps & Games",
  description:
    "Original applications, creative utilities, and indie games designed and published independently by Utopixel Studio.",
};

export default async function PortfolioPage() {
  const projects = await getCachedPublishedProjects();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 md:py-20 space-y-10">
      <div className="border-b border-sandstone-line pb-8 space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
          01 / Release Catalog
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-charcoal-ink">
          Original Releases
        </h1>
        <p className="text-base md:text-lg text-warm-stone max-w-2xl">
          Self-published applications, creative audio tools, and small-scope
          indie games crafted in-house by Utopixel Studio.
        </p>
      </div>

      <PortfolioGrid projects={projects} />
    </div>
  );
}
