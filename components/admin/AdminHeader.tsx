"use client";

import React from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ExternalLink, Shield, Menu } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  publicSiteUrl?: string;
  onMobileMenuToggle?: () => void;
}

export function AdminHeader({
  title,
  subtitle,
  publicSiteUrl = "/",
  onMobileMenuToggle,
}: AdminHeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-card/70 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        {onMobileMenuToggle && (
          <button
            type="button"
            onClick={onMobileMenuToggle}
            className="sm:hidden p-2 rounded-xl border border-border text-foreground hover:bg-muted-background transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-foreground truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[11px] text-muted font-mono hidden sm:block truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <a
          href={publicSiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:border-[#00E5FF]/50 hover:text-[#00E5FF] text-xs font-semibold text-foreground transition-colors"
          title="Open Public Portfolio in new tab"
        >
          <span className="hidden md:inline">View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />
        </a>

        <ThemeToggle />

        <div className="hidden md:flex items-center gap-2 pl-2 border-l border-border">
          <div className="w-7 h-7 rounded-lg bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/35 flex items-center justify-center font-bold text-xs">
            <Shield className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <span className="text-xs font-semibold text-foreground block">
              Admin
            </span>
            <span className="text-[10px] text-[#00E5FF] font-mono block">
              Verified RLS
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
