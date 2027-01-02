import React from "react";
import { SocialLink } from "@/lib/db/types";
import { BRAND_NAME } from "@/lib/branding";

interface FooterProps {
  socialLinks?: SocialLink[];
  tagline?: string;
  brandStatement?: string;
  email?: string;
  location?: string;
}

/**
 * Clean minimal centered footer matching the reference video.
 */
export function Footer({
  brandStatement,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-border/60 bg-background py-8 transition-colors z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-1.5">
        <p className="text-xs text-muted">
          © {year} <span className="font-semibold text-foreground">{BRAND_NAME}</span>.
          {brandStatement && !brandStatement.includes(BRAND_NAME)
            ? ` ${brandStatement}`
            : " All rights reserved."}
        </p>
      </div>
    </footer>
  );
}
