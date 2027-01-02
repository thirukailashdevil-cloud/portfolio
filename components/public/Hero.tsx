"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Profile, SocialLink } from "@/lib/db/types";
import { MOTION_EASE, MOTION_DURATION } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import {
  ArrowDown,
  MapPin,
  Briefcase,
  Mail,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  ExternalLink,
  FileText,
  Layers,
} from "lucide-react";

interface HeroProps {
  profile: Profile;
  heroSettings?: Record<string, any>;
  socialLinks?: SocialLink[];
  roleTags?: string[];
}

export function Hero({
  profile,
  heroSettings,
  socialLinks = [],
  roleTags = [],
}: HeroProps) {
  const greeting =
    typeof heroSettings?.greeting === "string" && heroSettings.greeting.trim()
      ? heroSettings.greeting.trim()
      : "Hi! I'm";
  const title = heroSettings?.title || BRAND_NAME;
  const roleLine =
    heroSettings?.highlighted_phrase ||
    profile.title ||
    "Full-Stack Developer | BCA Student";
  const subtitle =
    heroSettings?.subtitle ||
    profile.short_intro ||
    "Building modern web experiences. Solving real-world problems with resilient code.";
  const expertiseLabel =
    typeof heroSettings?.expertise_label === "string" && heroSettings.expertise_label.trim()
      ? heroSettings.expertise_label.trim()
      : "Full-Stack, Problem Solving";
  const connectLabel =
    typeof heroSettings?.connect_label === "string" && heroSettings.connect_label.trim()
      ? heroSettings.connect_label.trim()
      : "Connect with me";
  const doingLabel =
    typeof heroSettings?.doing_label === "string" && heroSettings.doing_label.trim()
      ? heroSettings.doing_label.trim()
      : "See what I'm doing";

  const customHeroTags = Array.isArray(heroSettings?.hero_tags)
    ? heroSettings.hero_tags.filter((t: unknown): t is string => typeof t === "string" && t.trim().length > 0)
    : [];

  const pillTags =
    customHeroTags.length > 0
      ? customHeroTags.slice(0, 8)
      : roleTags.length > 0
      ? roleTags.slice(0, 6)
      : [
          "Full-Stack Developer",
          "Next.js Engineer",
          "UI/UX Focused",
          "Supabase & Postgres",
          "1st Dan Black Belt",
        ];

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes("github")) return <Github className="w-5 h-5" />;
    if (p.includes("linkedin")) return <Linkedin className="w-5 h-5" />;
    if (p.includes("instagram")) return <Instagram className="w-5 h-5" />;
    if (p.includes("facebook")) return <Facebook className="w-5 h-5" />;
    if (p.includes("mail") || p.includes("email")) return <Mail className="w-5 h-5" />;
    return <ExternalLink className="w-5 h-5" />;
  };

  const githubLink = socialLinks.find((l) => l.platform.toLowerCase().includes("github"));

  return (
    <section
      id="home"
      className="relative overflow-hidden min-h-[calc(100svh-4.5rem)] flex flex-col justify-between pt-8 pb-8 sm:pt-12 sm:pb-10 lg:pr-14"
    >
      {/* Subtle ambient glow behind portrait side */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle, rgba(var(--accent-rgb), 0.14) 0%, rgba(var(--primary-rgb), 0.08) 45%, rgba(var(--violet-rgb), 0.12) 100%)",
        }}
        className="pointer-events-none absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full blur-[120px]"
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 my-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT COLUMN: Exact Video Typography, Pills, 3 Info Cards & Dual Social Rows */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, ease: MOTION_EASE.out }}
              className="space-y-1"
            >
              <p className="text-3xl sm:text-4xl lg:text-[42px] font-light tracking-tight text-foreground">
                {greeting}
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-6xl font-black tracking-tight leading-[1.06] text-brand-gradient uppercase">
                {title}
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.14, ease: MOTION_EASE.out }}
              className="space-y-3"
            >
              <p className="text-base sm:text-lg font-semibold text-foreground">
                {roleLine}{" "}
                <span className="inline-block w-[2px] h-4 bg-[var(--accent)] align-middle ml-0.5 caret-blink" />
              </p>
              <p className="text-sm sm:text-[15px] text-muted max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {subtitle}
              </p>
            </motion.div>

            {/* Skill / Role Pill Chips */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.24, ease: MOTION_EASE.out }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1"
            >
              {pillTags.map((tag) => (
                <span
                  key={tag}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-card/80 border border-border text-foreground/90 hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors cursor-default"
                >
                  {tag}
                </span>
              ))}
            </motion.div>

            {/* 3 Compact Info Cards Row (Location | Expertise | Contact) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.34, ease: MOTION_EASE.out }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto lg:mx-0 pt-2"
            >
              <div className="px-4 py-3 rounded-xl border border-border bg-card/75 backdrop-blur-sm text-left space-y-0.5 hover:border-[#00E5FF]/40 transition-colors">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  Location
                </span>
                <p className="text-xs font-semibold text-foreground truncate">
                  {profile.location}
                </p>
              </div>

              <div className="px-4 py-3 rounded-xl border border-border bg-card/75 backdrop-blur-sm text-left space-y-0.5 hover:border-[#00E5FF]/40 transition-colors">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Briefcase className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  Expertise
                </span>
                <p className="text-xs font-semibold text-foreground truncate">
                  {expertiseLabel}
                </p>
              </div>

              <div className="px-4 py-3 rounded-xl border border-border bg-card/75 backdrop-blur-sm text-left space-y-0.5 hover:border-[#00E5FF]/40 transition-colors">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Mail className="w-3.5 h-3.5 text-[var(--violet)]" />
                  Contact
                </span>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-xs font-semibold text-foreground hover:text-[var(--accent-text)] transition-colors block truncate"
                >
                  {profile.email}
                </a>
              </div>
            </motion.div>

            {/* Bottom Dual Icon Groups: "Connect with me" & "See what I'm doing" */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.44, ease: MOTION_EASE.out }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-8 sm:gap-12 pt-5"
            >
              {socialLinks.length > 0 && (
                <div className="space-y-2.5 text-center">
                  <span className="text-[11px] font-medium text-muted block">
                    {connectLabel}
                  </span>
                  <div className="flex items-center gap-3.5">
                    {socialLinks.slice(0, 5).map((link) => (
                      <motion.a
                        key={link.id}
                        href={link.url}
                        target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        whileHover={{ scale: 1.18, y: -2 }}
                        whileTap={{ scale: 0.94 }}
                        aria-label={link.platform}
                        title={link.platform}
                        className="text-foreground/85 hover:text-[#00E5FF] transition-colors"
                      >
                        {getSocialIcon(link.icon || link.platform)}
                      </motion.a>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-center">
                <span className="text-[11px] font-medium text-muted block">
                  {doingLabel}
                </span>
                <div className="flex items-center justify-center gap-4">
                  {githubLink && (
                    <motion.a
                      href={githubLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.18, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      aria-label="GitHub Projects"
                      title="GitHub"
                      className="text-foreground/85 hover:text-[#00E5FF] transition-colors"
                    >
                      <Github className="w-5 h-5" />
                    </motion.a>
                  )}
                  <motion.div whileHover={{ scale: 1.18, y: -2 }} whileTap={{ scale: 0.94 }}>
                    <TransitionLink
                      href="/projects"
                      transitionLabel="Projects"
                      aria-label="Explore Projects"
                      title="Projects"
                      className="text-foreground/85 hover:text-[#00E5FF] transition-colors inline-flex"
                    >
                      <Layers className="w-5 h-5" />
                    </TransitionLink>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.18, y: -2 }} whileTap={{ scale: 0.94 }}>
                    <TransitionLink
                      href="/resume"
                      transitionLabel="Resume"
                      aria-label="View Resume"
                      title="Resume"
                      className="text-foreground/85 hover:text-[#8B5CF6] transition-colors inline-flex"
                    >
                      <FileText className="w-5 h-5" />
                    </TransitionLink>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Dramatic Monochrome Floating Portrait fading into Pure Black */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.2, ease: MOTION_EASE.out }}
            className="lg:col-span-5 flex items-center justify-center relative"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-72 h-72 sm:w-96 sm:h-96 lg:w-[440px] lg:h-[460px] flex items-center justify-center will-change-transform"
            >
              {profile.avatar_url ? (
                <div className="relative w-full h-full portrait-fade-mask overflow-hidden">
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name || BRAND_NAME}
                    fill
                    priority
                    sizes="(max-width: 640px) 288px, (max-width: 1024px) 384px, 440px"
                    className="object-cover grayscale contrast-110 transition-all duration-700 hover:grayscale-0"
                  />
                </div>
              ) : (
                <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-[#00E5FF]/20 via-[#0B0F17] to-[#8B5CF6]/20 border border-border flex flex-col items-center justify-center text-center shadow-[0_0_90px_-20px_rgba(0,229,255,0.4)]">
                  <span className="font-mono font-black text-7xl tracking-tighter text-brand-gradient">
                    RT
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-muted mt-2">
                    {BRAND_NAME}
                  </span>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Center Animated Scroll Down Cue */}
      <div className="relative z-10 flex justify-center pt-6">
        <a
          href="#about-splash"
          aria-label="Scroll down to About section"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-muted hover:text-[#00E5FF] transition-colors"
        >
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="w-4 h-4" />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
