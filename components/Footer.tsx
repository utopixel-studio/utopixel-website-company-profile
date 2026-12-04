import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteConfig } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";

export function Footer({ siteConfig }: { siteConfig: SiteConfig }) {
  const socialEntries = [
    { label: "GitHub", href: siteConfig.socials.github },
    { label: "LinkedIn", href: siteConfig.socials.linkedin },
    { label: "Instagram", href: siteConfig.socials.instagram },
    { label: "Dribbble", href: siteConfig.socials.dribbble },
  ].filter((item): item is { label: string; href: string } =>
    Boolean(item.href && item.href.trim())
  );

  return (
    <footer className="border-t border-sandstone-line bg-paper-sand mt-auto">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-sandstone-line">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo size="md" />
            </Link>
            <p className="text-sm leading-relaxed text-warm-stone max-w-sm">
              {siteConfig.tagline}
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-charcoal-ink bg-pure-white border border-sandstone-line px-3 py-1.5">
              <span className="w-2 h-2 bg-bauhaus-cobalt inline-block" />
              <span>{siteConfig.availability}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
              Navigation
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-charcoal-ink hover:text-bauhaus-cobalt transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="text-charcoal-ink hover:text-bauhaus-cobalt transition-colors"
                >
                  Apps & Games
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-charcoal-ink hover:text-bauhaus-cobalt transition-colors"
                >
                  Devlog
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-warm-stone hover:text-bauhaus-cobalt transition-colors"
                >
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-warm-stone">
              Studio & Community
            </p>
            <div className="space-y-2 text-sm">
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="inline-flex items-center gap-1.5 font-medium text-charcoal-ink hover:text-bauhaus-cobalt transition-colors"
              >
                <span>{siteConfig.contactEmail}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <p className="text-warm-stone">{siteConfig.location}</p>
            </div>

            {socialEntries.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-3">
                {socialEntries.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono uppercase tracking-wider text-charcoal-ink/80 hover:text-bauhaus-cobalt border border-sandstone-line bg-pure-white px-2.5 py-1 transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-warm-stone font-mono">
          <p>{siteConfig.footerNote}</p>
          <p className="uppercase tracking-wider">
            Paper Sand / Charcoal Ink / Bauhaus Cobalt
          </p>
        </div>
      </div>
    </footer>
  );
}
