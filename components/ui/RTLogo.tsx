"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useBranding } from "@/components/branding/BrandingProvider";
import { BRAND_NAME } from "@/lib/branding";

interface RTLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  href?: string;
  showWordmark?: boolean;
  wordmarkOverride?: string;
  /** Optional explicit override used in preview/modal contexts */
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
    lg: "w-14 h-14 text-lg",
  };

  const imgSizeClasses = {
    sm: "h-8 max-w-[110px]",
    md: "h-10 max-w-[140px]",
    lg: "h-14 max-w-[180px]",
  };

  const showImage = Boolean(effectiveLogoUrl && failedUrl !== effectiveLogoUrl);

  const logoMark = showImage ? (
    <div
      className={`relative inline-flex items-center justify-center rounded-xl shrink-0 transition-transform duration-200 group-hover:scale-105 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveLogoUrl!}
        alt={`${displayName} logo`}
        onError={() => setFailedUrl(effectiveLogoUrl)}
        className={`${imgSizeClasses[size]} w-auto object-contain rounded-lg select-none`}
      />
    </div>
  ) : (
    <div
      className={`relative inline-flex items-center justify-center font-bold tracking-tight rounded-xl bg-gradient-to-br from-[#0066FF] to-[#00E5FF] p-[1.5px] shadow-[0_0_20px_-6px_rgba(0,102,255,0.65)] transition-transform duration-200 group-hover:scale-105 shrink-0 ${className}`}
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

  // Split trailing dot for cyan highlight on Thirukailash.R.N.
  const renderWordmark = () => {
    if (displayName === "Thirukailash.R.N.") {
      return (
        <>
          Thirukailash<span className="text-[#00E5FF]">.</span>R
          <span className="text-[#0066FF]">.</span>N
          <span className="text-[#00E5FF]">.</span>
        </>
      );
    }
    return displayName;
  };

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-xl"
      >
        {logoMark}
        {showWordmark && (
          <span className="font-bold text-foreground tracking-tight text-sm sm:text-base group-hover:text-[#00E5FF] transition-colors hidden sm:inline-block whitespace-nowrap">
            {renderWordmark()}
          </span>
        )}
      </Link>
    );
  }

  return logoMark;
}
