import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper-sand text-charcoal-ink flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-pure-white border border-sandstone-line p-8 sm:p-10 space-y-6">
        <BrandLogo size="sm" />
        <div className="space-y-2 pt-2 border-t border-sandstone-line">
          <p className="font-mono text-xs uppercase tracking-widest text-bauhaus-cobalt">
            Error 404
          </p>
          <h1 className="font-display text-3xl font-bold text-charcoal-ink">
            Page not found
          </h1>
          <p className="text-sm leading-relaxed text-warm-stone">
            The project, article, or route you requested is unavailable or has
            been moved.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-bauhaus-cobalt text-pure-white text-sm font-medium px-5 py-3 hover:bg-charcoal-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 border border-sandstone-line bg-paper-sand text-charcoal-ink text-sm font-medium px-5 py-3 hover:border-charcoal-ink transition-colors"
          >
            <span>Browse Apps & Games</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
