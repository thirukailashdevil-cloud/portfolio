"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Profile } from "@/lib/db/types";
import type { AboutContentConfig } from "@/lib/branding";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { CountUpStat } from "@/components/motion/CountUpStat";
import { MOTION_EASE } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";
import { Code2, Timer, Cpu, Trophy, Compass } from "lucide-react";

interface AboutShowcaseProps {
  profile: Profile;
  about: AboutContentConfig;
  stats: {
    projects: number;
    skills: number;
    experiences: number;
    achievements: number;
  };
}

export function AboutShowcase({ profile, about, stats }: AboutShowcaseProps) {
  const statItems = [
    { label: "Projects Built", value: stats.projects, icon: Code2 },
    { label: "Experience Roles", value: stats.experiences, icon: Timer },
    { label: "Skills Mastered", value: stats.skills, icon: Cpu },
    { label: "Honors & Awards", value: stats.achievements, icon: Trophy },
  ];

  return (
    <section id="about" className="relative scroll-mt-20 overflow-hidden">
      {/* 1. Full-Screen Editorial Chapter Splash: "ABOUT ME?" */}
      <div
        id="about-splash"
        className="min-h-[60svh] sm:min-h-[72svh] flex items-center justify-center px-6 py-20 lg:pr-14"
      >
        <Reveal>
          <h2 className="text-5xl sm:text-7xl lg:text-8xl font-light tracking-[0.06em] text-center select-none">
            <span className="text-foreground">ABOUT </span>
            <motion.span
              initial={{ opacity: 0.25 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.9, delay: 0.15, ease: MOTION_EASE.out }}
              className="text-violet-gradient font-medium"
            >
              ME?
            </motion.span>
          </h2>
        </Reveal>
      </div>

      {/* 2. Split Circuit Portrait + "Who am I?" Glass Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 lg:pr-20 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Portrait inside glowing cyber circuit backdrop */}
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/4] sm:aspect-[5/4] w-full rounded-3xl overflow-hidden circuit-card-bg border border-border shadow-[0_30px_90px_-30px_rgba(139,92,246,0.3)] group">
              {/* Crisp inline SVG diagonal neon beams + circuit lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 480"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <linearGradient id="beamViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: "var(--violet)", stopOpacity: 0.95 }} />
                    <stop offset="100%" style={{ stopColor: "var(--violet)", stopOpacity: 0 }} />
                  </linearGradient>
                  <linearGradient id="beamCyan" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.95 }} />
                    <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
                  </linearGradient>
                </defs>
                <line x1="0" y1="90" x2="140" y2="0" stroke="url(#beamViolet)" strokeWidth="4" />
                <line x1="460" y1="0" x2="600" y2="120" stroke="url(#beamCyan)" strokeWidth="4" />
                <line x1="505" y1="40" x2="600" y2="180" stroke="url(#beamCyan)" strokeWidth="1.5" opacity="0.6" />
                <path
                  d="M0 180 H70 L95 205 H130 M0 230 H55 L75 250 H110 M0 280 H80 L105 305 H140"
                  style={{ stroke: "var(--violet)" }}
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.32"
                />
                <path
                  d="M600 180 H530 L505 205 H470 M600 230 H545 L525 250 H490 M600 280 H520 L495 305 H460"
                  style={{ stroke: "var(--accent)" }}
                  strokeWidth="1.2"
                  fill="none"
                  opacity="0.32"
                />
                <circle cx="130" cy="205" r="3" style={{ fill: "var(--violet)" }} opacity="0.55" />
                <circle cx="110" cy="250" r="3" style={{ fill: "var(--violet)" }} opacity="0.5" />
                <circle cx="470" cy="205" r="3" style={{ fill: "var(--accent)" }} opacity="0.55" />
                <circle cx="490" cy="250" r="3" style={{ fill: "var(--accent)" }} opacity="0.5" />
              </svg>

              {about.portrait_url || profile.avatar_url ? (
                <Image
                  src={about.portrait_url || profile.avatar_url!}
                  alt={profile.full_name || BRAND_NAME}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-10 text-center space-y-3">
                  <div className="w-28 h-28 rounded-3xl bg-background/60 backdrop-blur-md border border-[#00E5FF]/40 flex items-center justify-center shadow-[0_0_50px_-10px_rgba(0,229,255,0.4)]">
                    <span className="font-mono font-black text-5xl text-brand-gradient">
                      RT
                    </span>
                  </div>
                  <p className="text-sm font-mono text-muted">{profile.brand_statement}</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </Reveal>

          {/* Right: "Who am I?" Floating Glass Card */}
          <Reveal delay={0.1} className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.28, ease: MOTION_EASE.out }}
              className="rounded-3xl border border-border bg-card/85 backdrop-blur-xl p-7 sm:p-10 space-y-5 shadow-[0_24px_70px_-32px_rgba(139,92,246,0.3)]"
            >
              <div className="border-b border-border pb-3">
                <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-violet-gradient inline-block">
                  Who am I?
                </h3>
                <span className="inline-block w-[2px] h-7 bg-[var(--violet)] align-middle ml-1 caret-blink" />
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-foreground/85 leading-relaxed">
                <p>{profile.bio}</p>
                {about.secondary_paragraphs.slice(0, 2).map((para, idx) => (
                  <p key={idx} className="text-muted">
                    {para}
                  </p>
                ))}
              </div>
            </motion.div>
          </Reveal>
        </div>

        {/* 3. Four-Column Live Stats Cards Row */}
        <StaggerGrid
          stagger={0.08}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-20 max-w-4xl mx-auto"
        >
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.label}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.24 }}
                  className="p-6 sm:p-7 rounded-2xl elevated-card flex flex-col items-center text-center space-y-3"
                >
                  <div className="text-[var(--violet)]">
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-3xl sm:text-4xl font-black text-brand-gradient tabular-nums">
                    <CountUpStat value={item.value} />+
                  </span>
                  <span className="text-xs font-medium text-muted">
                    {item.label}
                  </span>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* 4. Hobbies / Professional Interests Row */}
        {about.interests.length > 0 && (
          <Reveal delay={0.1} className="mt-16 space-y-5">
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-[var(--accent-text)]" />
              <span>Interests &amp; Focus</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              {about.interests.map((interest, idx) => (
                <motion.span
                  key={`${interest}-${idx}`}
                  whileHover={{ y: -2, scale: 1.03 }}
                  className="px-4 py-2.5 rounded-xl border border-border bg-card/85 text-xs sm:text-sm font-medium text-foreground/90 hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors cursor-default"
                >
                  {interest}
                </motion.span>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
