"use client";

import React, { useState } from "react";

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MediaImage({
  src,
  alt,
  className = "",
  fallbackLabel = "Utopixel Studio",
}: MediaImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const effectiveSrc = src?.trim() || "";
  const hasError = !effectiveSrc || failedSrc === effectiveSrc;

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-paper-sand border border-sandstone-line text-warm-stone p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="inline-block w-4 h-4 bg-bauhaus-cobalt mb-3" />
        <span className="font-mono text-xs uppercase tracking-widest">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={effectiveSrc}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(effectiveSrc)}
    />
  );
}
