import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getCachedPostBySlug, getCachedPublishedPosts } from "@/lib/data";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { MediaImage } from "@/components/MediaImage";

export async function generateStaticParams() {
  const posts = await getCachedPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  return {
    title: post.title,
    description: post.excerpt,
  };
}

async function BlogDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getCachedPostBySlug(slug),
    getCachedPublishedPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const relatedPosts = allPosts
    .filter((item) => item.id !== post.id)
    .slice(0, 2);

  return (
    <article className="mx-auto max-w-4xl px-5 sm:px-8 py-12 md:py-16 space-y-10">
      <div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-warm-stone hover:text-bauhaus-cobalt transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Devlog</span>
        </Link>
      </div>

      <header className="space-y-5 border-b border-sandstone-line pb-8">
        <div className="flex flex-wrap items-center gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-mono uppercase tracking-wider bg-pure-white border border-sandstone-line px-2.5 py-1 text-charcoal-ink"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-charcoal-ink">
          {post.title}
        </h1>

        <p className="text-lg leading-relaxed text-charcoal-ink/80">
          {post.excerpt}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-mono text-warm-stone">
          <span className="text-charcoal-ink font-medium">{post.author}</span>
          <span>/</span>
          <span>Published {post.publishedAt}</span>
          <span>/</span>
          <span className="text-bauhaus-cobalt">{post.readingTime}</span>
        </div>
      </header>

      <div className="border border-sandstone-line bg-pure-white overflow-hidden">
        <div className="aspect-[16/9] w-full">
          <MediaImage
            src={post.coverImage}
            alt={post.title}
            fallbackLabel={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="bg-pure-white border border-sandstone-line p-7 sm:p-10 md:p-12">
        <MarkdownRenderer content={post.content} />
      </div>

      {relatedPosts.length > 0 && (
        <section className="pt-6 border-t border-sandstone-line space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-charcoal-ink">
              More from the Devlog
            </h2>
            <Link
              href="/blog"
              className="text-xs font-mono uppercase tracking-wider text-bauhaus-cobalt hover:underline"
            >
              All Devlogs →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {relatedPosts.map((item) => (
              <Link
                key={item.id}
                href={`/blog/${item.slug}`}
                className="group bg-pure-white border border-sandstone-line hover:border-bauhaus-cobalt p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-warm-stone">
                    {item.publishedAt} · {item.readingTime}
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

function BlogDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8 py-14 space-y-8 animate-pulse">
      <div className="h-4 w-32 bg-sandstone-line" />
      <div className="h-12 w-3/4 bg-sandstone-line" />
      <div className="aspect-[16/9] w-full bg-pure-white border border-sandstone-line" />
    </div>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<BlogDetailSkeleton />}>
      <BlogDetailContent params={params} />
    </Suspense>
  );
}
