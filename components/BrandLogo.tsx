import React from "react";

interface BrandLogoProps {
  variant?: "full" | "mark";
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    markWidth: 34,
    markHeight: 28,
    gap: "gap-2.5",
    titleClass: "text-[15px] leading-[1.02]",
    subClass: "text-[13.5px] leading-[1.05]",
  },
  md: {
    markWidth: 42,
    markHeight: 34,
    gap: "gap-3",
    titleClass: "text-[18px] leading-[1.02]",
    subClass: "text-[16px] leading-[1.05]",
  },
  lg: {
    markWidth: 54,
    markHeight: 44,
    gap: "gap-3.5",
    titleClass: "text-[22px] leading-[1.02]",
    subClass: "text-[19px] leading-[1.05]",
  },
} as const;

export function BrandLogo({
  variant = "full",
  size = "md",
  subtitle = "Studio",
  className = "",
}: BrandLogoProps) {
  const cfg = SIZE_MAP[size];

  return (
    <span
      className={`inline-flex items-center ${cfg.gap} select-none ${className}`}
    >
      <svg
        width={cfg.markWidth}
        height={cfg.markHeight}
        viewBox="0 0 108 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Inner solid U pillar */}
        <path
          d="M20 0H44V56A12 12 0 0 1 20 56V0Z"
          fill="#18181A"
        />
        {/* Outer U wrap connected to P vertical stem */}
        <path
          d="M0 0H12V56A20 20 0 0 0 52 56V20H64V88H52V80.98A32 32 0 0 1 0 56V0Z"
          fill="#18181A"
        />
        {/* P upper arch */}
        <path
          d="M52 0H76A32 32 0 0 1 76 64H64V52H76A20 20 0 0 0 76 12H52V0Z"
          fill="#18181A"
        />
        {/* Bauhaus Cobalt pixel inside P counter */}
        <rect x="72" y="24" width="16" height="16" fill="#2347D6" />
      </svg>

      {variant === "full" && (
        <span className="flex flex-col font-display tracking-[-0.03em] text-charcoal-ink">
          <span className={`font-bold ${cfg.titleClass}`}>Utopixel</span>
          <span className={`font-normal text-charcoal-ink/90 ${cfg.subClass}`}>
            {subtitle}
          </span>
        </span>
      )}
    </span>
  );
}
