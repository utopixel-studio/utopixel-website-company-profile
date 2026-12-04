"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const NAV_ITEMS = [
  { href: "/portfolio", label: "Releases" },
  { href: "/blog", label: "Devlog" },
  { href: "/#about", label: "Studio" },
  { href: "/#contact", label: "Contact" },
];

function NavLinks({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/portfolio"
            ? pathname.startsWith("/portfolio")
            : item.href === "/blog"
              ? pathname.startsWith("/blog")
              : false;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={
              mobile
                ? `flex items-center justify-between py-3 border-b border-sandstone-line text-base font-medium transition-colors ${
                    isActive
                      ? "text-bauhaus-cobalt"
                      : "text-charcoal-ink hover:text-bauhaus-cobalt"
                  }`
                : `relative text-sm font-medium transition-colors py-1 ${
                    isActive
                      ? "text-bauhaus-cobalt"
                      : "text-charcoal-ink/80 hover:text-charcoal-ink"
                  }`
            }
          >
            <span>{item.label}</span>
            {!mobile && isActive && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 right-0 h-0.5 bg-bauhaus-cobalt"
              />
            )}
          </Link>
        );
      })}
    </>
  );
}

function NavLinksFallback() {
  return (
    <>
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="text-sm font-medium text-charcoal-ink/80 hover:text-charcoal-ink py-1"
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-paper-sand/92 backdrop-blur-md border-b border-sandstone-line">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="Utopixel Studio Home"
          className="shrink-0 focus-visible:outline-bauhaus-cobalt"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8"
        >
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/admin"
            className="text-xs font-mono uppercase tracking-wider text-warm-stone hover:text-charcoal-ink transition-colors px-2 py-1"
          >
            Admin
          </Link>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1.5 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-4 py-2.5 hover:bg-charcoal-ink transition-colors"
          >
            <span>Say Hello</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-sandstone-line bg-pure-white text-charcoal-ink hover:border-charcoal-ink transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-sandstone-line bg-pure-white px-5 pb-6 pt-3">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col"
          >
            <Suspense fallback={<NavLinksFallback />}>
              <NavLinks mobile onNavigate={() => setMobileOpen(false)} />
            </Suspense>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-3 border-b border-sandstone-line text-sm font-mono uppercase tracking-wider text-warm-stone hover:text-charcoal-ink"
            >
              Admin Panel
            </Link>
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex items-center justify-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-4 py-3"
            >
              <span>Say Hello</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
