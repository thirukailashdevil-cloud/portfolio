"use client";

import React, { useState } from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { useBranding } from "@/components/branding/BrandingProvider";
import { BRAND_NAME } from "@/lib/branding";

interface RTLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "header";
  href?: string;
  showWordmark?: boolean;
  wordmarkOverride?: string;
  logoUrlOverride?: string | null;
}

export function RTLogo({
  className = "",
  size = "md",
  href = "/",
  showWordmark = true,
  wordmarkOverride,
  logoUrlOverride,
}: RTLogoProps) {
  const { branding } = useBranding();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const effectiveLogoUrl =
    logoUrlOverride !== undefined ? logoUrlOverride : branding.logo_url;
  const monogram = (branding.logo_text || "RT").slice(0, 3).toUpperCase();
  const displayName = wordmarkOverride || branding.site_name || BRAND_NAME;

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 sm:w-16 sm:h-16 text-lg sm:text-xl",
    header: "w-12 h-12 sm:w-14 sm:h-14 lg:w-[60px] lg:h-[60px] text-lg sm:text-xl lg:text-2xl",
  };

  const imgSizeClasses = {
    sm: "h-8 max-w-[110px]",
    md: "h-10 max-w-[150px]",
    lg: "h-14 sm:h-16 max-w-[210px]",
    header: "h-12 sm:h-14 lg:h-[60px] max-w-[180px] sm:max-w-[220px] lg:max-w-[260px]",
  };

  const showImage = Boolean(effectiveLogoUrl && failedUrl !== effectiveLogoUrl);

  const logoMark = showImage ? (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveLogoUrl!}
        alt={`${displayName} logo`}
        onError={() => setFailedUrl(effectiveLogoUrl)}
        className={`${imgSizeClasses[size]} w-auto object-contain select-none`}
      />
    </div>
  ) : (
    <div
      className={`relative inline-flex items-center justify-center font-bold tracking-tight rounded-xl bg-gradient-to-br from-[#0066FF] to-[#00E5FF] p-[1.5px] shadow-[0_0_24px_-6px_rgba(0,102,255,0.7)] transition-transform duration-200 group-hover:scale-105 shrink-0 ${className}`}
    >
      <div
        className={`${sizeClasses[size]} flex items-center justify-center rounded-[10px] bg-black text-white font-mono font-black select-none border border-white/10`}
      >
        {monogram.length === 2 ? (
          <>
            <span className="text-white">{monogram[0]}</span>
            <span className="text-[#00E5FF] -ml-[1px]">{monogram[1]}</span>
          </>
        ) : (
          <span className="text-[#00E5FF]">{monogram}</span>
        )}
      </div>
    </div>
  );

  const renderWordmark = () => {
    const upper = displayName.toUpperCase();
    if (upper === "R.N. THIRUKAILASH" || upper === "R.N.THIRUKAILASH") {
      return (
        <>
          R<span className="text-[#00E5FF]">.</span>N
          <span className="text-[#0066FF]">.</span> THIRUKAILASH
        </>
      );
    }
    return displayName;
  };

  if (href) {
    return (
      <TransitionLink
        href={href}
        aria-label={displayName}
        className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-xl shrink-0"
      >
        {logoMark}
        {showWordmark && (
          <span className="font-bold text-foreground tracking-[0.06em] text-xs sm:text-sm group-hover:text-[#00E5FF] transition-colors hidden sm:inline-block whitespace-nowrap">
            {renderWordmark()}
          </span>
        )}
      </TransitionLink>
    );
  }

  return logoMark;
}
