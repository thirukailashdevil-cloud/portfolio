"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Profile, SocialLink } from "@/lib/db/types";
import { MOTION_EASE, MOTION_DURATION } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";
import {
  ArrowRight,
  ChevronDown,
  Download,
  Mail,
  MapPin,
  ShieldCheck,
  Github,
  Linkedin,
  Instagram,
  Facebook,
} from "lucide-react";

interface HeroProps {
  profile: Profile;
  heroSettings?: Record<string, any>;
  socialLinks?: SocialLink[];
}

export function Hero({ profile, heroSettings, socialLinks = [] }: HeroProps) {
  const title = heroSettings?.title || BRAND_NAME;
  const eyebrow = heroSettings?.eyebrow || profile.brand_statement || "Discipline Beyond Code";
  const subtitle = heroSettings?.subtitle || profile.short_intro || profile.bio;
  const ctaProjects = heroSettings?.cta_projects_label || "View Projects";
  const ctaResume = heroSettings?.cta_resume_label || "Download Resume";
  const ctaContact = heroSettings?.cta_contact_label || "Get in Touch";

  // GPU-composited ambient parallax
  const { scrollY } = useScroll();
  const glowY = useTransform(scrollY, [0, 600], [0, 90]);
  const cardY = useTransform(scrollY, [0, 600], [0, 30]);

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes("github")) return <Github className="w-4 h-4" />;
    if (p.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
    if (p.includes("instagram")) return <Instagram className="w-4 h-4" />;
    if (p.includes("facebook")) return <Facebook className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  return (
    <section className="relative overflow-hidden pt-6 pb-20 sm:pb-28">
      {/* Subtle architectural engineering grid backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 tech-grid [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,#000_40%,transparent_100%)] pointer-events-none opacity-60"
      />

      {/* Ambient electric blue & cyan lighting */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.0, ease: MOTION_EASE.out }}
        className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-gradient-to-tr from-[#0066FF]/20 via-[#00E5FF]/12 to-transparent blur-[120px] pointer-events-none rounded-full"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Column: Layered staggered text entrance */}
          <div className="flex-1 text-center lg:text-left space-y-6">
            {/* Status & Philosophy Badges */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.05, ease: MOTION_EASE.out }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-semibold text-[#00E5FF]">
                <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse shadow-[0_0_8px_#00E5FF]" />
                <span>{profile.hero_badge || "Available for Opportunities"}</span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs font-mono text-muted">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0066FF]" />
                <span>{eyebrow}</span>
              </div>
            </motion.div>

            {/* Masked Main Headline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight text-foreground overflow-hidden leading-[1.05]">
                <motion.span
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.68, delay: 0.12, ease: MOTION_EASE.out }}
                  className="block"
                >
                  <span className="bg-gradient-to-r from-white via-white to-[#00E5FF] dark:from-white dark:via-[#E6F4FF] dark:to-[#00E5FF] bg-clip-text text-transparent">
                    {title}
                  </span>
                </motion.span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.normal, delay: 0.26, ease: MOTION_EASE.out }}
                className="text-lg sm:text-xl font-semibold text-[#00E5FF] font-mono tracking-tight"
              >
                {heroSettings?.highlighted_phrase || profile.title}
              </motion.p>
            </div>

            {/* Short Intro */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.34, ease: MOTION_EASE.out }}
              className="text-base sm:text-lg text-muted max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              {subtitle}
            </motion.p>

            {/* Location & Contact Meta */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.42, ease: MOTION_EASE.out }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-muted pt-1"
            >
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0066FF]" />
                <span>{profile.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#00E5FF]" />
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-[#00E5FF] transition-colors animated-underline"
                >
                  {profile.email}
                </a>
              </div>
            </motion.div>

            {/* Primary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.normal, delay: 0.5, ease: MOTION_EASE.out }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-4"
            >
              <Link
                href="/projects"
                prefetch={true}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm btn-electric hover:-translate-y-0.5 active:translate-y-0 group"
              >
                <span>{ctaProjects}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/resume"
                prefetch={true}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-border bg-card text-foreground font-semibold text-sm hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-all duration-200 hover:-translate-y-0.5"
              >
                <Download className="w-4 h-4 text-[#00E5FF]" />
                <span>{ctaResume}</span>
              </Link>

              <Link
                href="/contact"
                prefetch={true}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-border bg-background-alt text-foreground/85 font-semibold text-sm hover:text-foreground hover:border-[#0066FF]/50 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Mail className="w-4 h-4 text-[#0066FF]" />
                <span>{ctaContact}</span>
              </Link>
            </motion.div>

            {/* Social Links Row */}
            {socialLinks.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: MOTION_DURATION.normal, delay: 0.6 }}
                className="flex items-center justify-center lg:justify-start gap-2 pt-3"
              >
                <span className="text-xs font-mono text-muted mr-1">Connect:</span>
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    className="p-2 rounded-lg border border-border bg-card hover:text-[#00E5FF] hover:border-[#00E5FF]/50 hover:-translate-y-0.5 transition-all duration-200 text-muted"
                    aria-label={link.platform}
                    title={link.platform}
                  >
                    {getSocialIcon(link.icon || link.platform)}
                  </a>
                ))}
              </motion.div>
            )}
          </div>

          {/* Right Column: Masked Portrait Showcase with Electric Blue / Cyan Frame */}
          <motion.div
            style={{ y: cardY }}
            initial={{ opacity: 0, scale: 0.94, clipPath: "inset(10% 0% 0% 0% round 28px)" }}
            animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
            transition={{ duration: 0.82, delay: 0.2, ease: MOTION_EASE.out }}
            className="relative shrink-0 w-64 sm:w-80 lg:w-96 flex flex-col items-center"
          >
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-3xl p-[1.5px] bg-gradient-to-tr from-[#0066FF] via-[#00E5FF]/70 to-[#0066FF] shadow-[0_24px_80px_-24px_rgba(0,102,255,0.65)] group">
              <div className="w-full h-full rounded-[22px] overflow-hidden bg-[#05070A] flex flex-col items-center justify-center relative">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name || BRAND_NAME}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority
                    sizes="(max-width: 640px) 256px, 320px"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <motion.div
                      whileHover={{ rotate: [0, -2, 2, 0], scale: 1.04 }}
                      transition={{ duration: 0.4 }}
                      className="w-28 h-28 rounded-2xl bg-[#0D1117] border border-[#00E5FF]/25 flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,102,255,0.18)]"
                    >
                      <span className="font-mono font-black text-5xl tracking-tighter">
                        <span className="text-white">R</span>
                        <span className="text-[#00E5FF] -ml-1">T</span>
                      </span>
                    </motion.div>
                    <div>
                      <h3 className="font-bold text-white text-base tracking-tight">
                        {BRAND_NAME}
                      </h3>
                      <p className="text-xs font-mono text-[#00E5FF]/85">
                        1st Dan Black Belt • Full-Stack
                      </p>
                    </div>
                  </div>
                )}

                {/* Subtle bottom gradient for badge legibility */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"
                />

                {/* Floating Discipline Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.62, ease: MOTION_EASE.out }}
                  className="absolute bottom-3 right-3 bg-black/85 backdrop-blur-md border border-[#00E5FF]/40 px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_8px_#00E5FF]" />
                  <span className="text-xs font-mono font-semibold text-[#00E5FF]">
                    Shorin-Ryu Karate
                  </span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 0.5 }}
          className="hidden sm:flex justify-center pt-14"
        >
          <a
            href="#featured-projects"
            aria-label="Scroll to explore"
            className="inline-flex flex-col items-center gap-1.5 text-[11px] font-mono text-muted hover:text-[#00E5FF] transition-colors"
          >
            <span>Scroll to explore</span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
