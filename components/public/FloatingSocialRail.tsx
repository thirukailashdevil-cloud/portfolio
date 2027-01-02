"use client";

import React from "react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { SocialLink } from "@/lib/db/types";
import {
  Github,
  Linkedin,
  Instagram,
  Facebook,
  Mail,
  ExternalLink,
} from "lucide-react";

function getDockIcon(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("github")) return <Github className="w-4 h-4" />;
  if (p.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
  if (p.includes("instagram")) return <Instagram className="w-4 h-4" />;
  if (p.includes("facebook")) return <Facebook className="w-4 h-4" />;
  if (p.includes("mail") || p.includes("email")) return <Mail className="w-4 h-4" />;
  return <ExternalLink className="w-4 h-4" />;
}

/**
 * Floating right-side social dock + floating circular theme toggle
 * mirroring the reference video's persistent viewport chrome.
 */
export function FloatingSocialRail({
  socialLinks = [],
}: {
  socialLinks?: SocialLink[];
}) {
  return (
    <>
      {/* Floating Circular Theme Toggle (top-right below header on desktop) */}
      <div className="hidden lg:block fixed top-[76px] right-5 z-40">
        <ThemeToggle className="!w-10 !h-10 !rounded-full shadow-[0_8px_28px_-10px_rgba(0,0,0,0.45)] border-border/80 bg-card/85" />
      </div>

      {/* Floating Vertical Glass Social Dock (center-right edge on desktop) */}
      {socialLinks.length > 0 && (
        <motion.aside
          aria-label="Quick social links"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2.5 px-2 py-3 rounded-2xl border border-border bg-card/75 backdrop-blur-xl shadow-[0_12px_40px_-16px_rgba(0,0,0,0.5)]"
        >
          {socialLinks.slice(0, 6).map((link) => (
            <motion.a
              key={link.id}
              href={link.url}
              target={link.url.startsWith("mailto:") ? undefined : "_blank"}
              rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
              whileHover={{ scale: 1.18, y: -1 }}
              whileTap={{ scale: 0.94 }}
              className="p-1.5 rounded-lg text-muted hover:text-[#00E5FF] hover:bg-[#00E5FF]/10 transition-colors"
              aria-label={link.platform}
              title={link.platform}
            >
              {getDockIcon(link.icon || link.platform)}
            </motion.a>
          ))}
        </motion.aside>
      )}
    </>
  );
}
