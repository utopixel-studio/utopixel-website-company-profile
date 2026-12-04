import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin } from "lucide-react";
import {
  getCachedFeaturedProjects,
  getCachedLatestPosts,
  getCachedSiteConfig,
} from "@/lib/data";
import { MediaImage } from "@/components/MediaImage";

export default async function HomePage() {
  const [siteConfig, featuredProjects, latestPosts] = await Promise.all([
    getCachedSiteConfig(),
    getCachedFeaturedProjects(4),
    getCachedLatestPosts(3),
  ]);

  const socialEntries = [
    { label: "GitHub", href: siteConfig.socials.github },
    { label: "LinkedIn", href: siteConfig.socials.linkedin },
    { label: "Instagram", href: siteConfig.socials.instagram },
    { label: "Dribbble", href: siteConfig.socials.dribbble },
  ].filter((item): item is { label: string; href: string } =>
    Boolean(item.href && item.href.trim())
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-sandstone-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-8 space-y-7">
              <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-warm-stone">
                <span className="w-2.5 h-2.5 bg-bauhaus-cobalt inline-block" />
                <span>{siteConfig.heroEyebrow}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.05] text-charcoal-ink">
                {siteConfig.heroTitle}
              </h1>

              <p className="text-lg md:text-xl leading-relaxed text-charcoal-ink/80 max-w-2xl">
                {siteConfig.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2.5 bg-bauhaus-cobalt text-pure-white font-medium text-sm px-6 py-3.5 hover:bg-charcoal-ink transition-colors"
                >
                  <span>{siteConfig.heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 bg-pure-white text-charcoal-ink border border-sandstone-line hover:border-charcoal-ink font-medium text-sm px-6 py-3.5 transition-colors"
                >
                  <span>{siteConfig.heroSecondaryCtaLabel}</span>
                </a>
              </div>
            </div>

            {/* Bauhaus Studio Spec Panel */}
            <div className="lg:col-span-4">
              <div className="bg-pure-white border border-sandstone-line p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-sandstone-line pb-4">
                  <span className="font-mono text-xs uppercase tracking-widest text-warm-stone">
                    Studio Index
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-bauhaus-cobalt">
                    <span className="w-2 h-2 bg-bauhaus-cobalt inline-block" />
                    Active
                  </span>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-warm-stone font-mono text-xs uppercase">
                      Base
                    </span>
                    <span className="font-medium text-charcoal-ink text-right">
                      {siteConfig.location}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-warm-stone font-mono text-xs uppercase">
                      Status
                    </span>
                    <span className="font-medium text-charcoal-ink text-right">
                      {siteConfig.availability}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-warm-stone font-mono text-xs uppercase">
                      Focus Areas
                    </span>
                    <span className="font-medium text-charcoal-ink text-right">
                      {siteConfig.services.length} Core Tracks
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-sandstone-line flex items-center justify-between text-xs font-mono text-warm-stone">
                  <span>{siteConfig.companyName}</span>
                  <Link
                    href="/blog"
                    className="text-bauhaus-cobalt hover:underline"
                  >
                    Read Devlog →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Focus Areas Section */}
      <section id="about" className="border-b border-sandstone-line scroll-mt-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
                00 / Independent Studio
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-ink leading-[1.12]">
                {siteConfig.aboutHeading}
              </h2>
              <p className="text-base leading-relaxed text-charcoal-ink/80">
                {siteConfig.aboutBody}
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-sandstone-line border-y border-sandstone-line bg-pure-white">
              {siteConfig.services.map((service) => (
                <div
                  key={service.id}
                  className="p-6 md:p-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
                >
                  <div className="sm:col-span-2 font-mono text-sm font-semibold text-bauhaus-cobalt">
                    {service.number}
                  </div>
                  <div className="sm:col-span-10 space-y-2">
                    <h3 className="font-display text-xl font-bold text-charcoal-ink">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-warm-stone">
                      {service.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Releases */}
      <section className="border-b border-sandstone-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 md:py-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
                01 / Original Releases
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-ink">
                Apps & Games
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-bauhaus-cobalt hover:text-charcoal-ink transition-colors"
            >
              <span>Explore All Releases</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProjects.map((project) => (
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
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-warm-stone">
                      <span>{project.category}</span>
                      <span>{project.year}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-charcoal-ink group-hover:text-bauhaus-cobalt transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-warm-stone line-clamp-2">
                      {project.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-sandstone-line flex items-center justify-between text-xs font-mono">
                    <span className="text-charcoal-ink/75 truncate">
                      {project.tags.slice(0, 2).join(" · ")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-bauhaus-cobalt shrink-0">
                      Open
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Devlog Posts */}
      <section className="border-b border-sandstone-line">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 md:py-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
                02 / Studio Devlog
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-ink">
                Devlogs & Engineering Notes
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-bauhaus-cobalt hover:text-charcoal-ink transition-colors"
            >
              <span>Read All Notes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {latestPosts.map((post) => (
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
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono text-warm-stone">
                      <span>{post.publishedAt}</span>
                      <span>{post.readingTime}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-charcoal-ink group-hover:text-bauhaus-cobalt transition-colors leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-warm-stone line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-sandstone-line flex items-center justify-between text-xs font-mono">
                    <span className="text-charcoal-ink/80">{post.author}</span>
                    <span className="text-bauhaus-cobalt inline-flex items-center gap-1">
                      Read
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA Section */}
      <section id="contact" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 md:py-24">
          <div className="bg-pure-white border border-sandstone-line p-8 sm:p-12 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-bauhaus-cobalt">
                <span className="w-2 h-2 bg-bauhaus-cobalt inline-block" />
                <span>{siteConfig.availability}</span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-ink">
                Questions, press inquiries, or player feedback?
              </h2>
              <p className="text-base leading-relaxed text-warm-stone max-w-xl">
                We don&apos;t take client work, but we love hearing from players,
                fellow indie developers, and people using our apps. Reach out
                anytime for support, press kits, or to say hello.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-4">
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-bauhaus-cobalt text-pure-white font-medium text-sm px-6 py-4 hover:bg-charcoal-ink transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{siteConfig.contactEmail}</span>
              </a>

              <div className="flex items-center gap-2 text-xs font-mono text-warm-stone">
                <MapPin className="w-3.5 h-3.5" />
                <span>{siteConfig.location}</span>
              </div>

              {socialEntries.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {socialEntries.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono uppercase tracking-wider text-charcoal-ink/80 hover:text-bauhaus-cobalt underline underline-offset-4"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
