"use client";

import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { SplitText, Magnetic } from "@/components/motion/PremiumFX";
import Image from "next/image";
import type { Profile, Education } from "@/lib/db/types";
import type { AboutContentConfig, AboutPillar } from "@/lib/branding";
import { Reveal, StaggerGrid, StaggerItem, TimelineSpine } from "@/components/motion/Reveal";
import {
  GraduationCap,
  ShieldCheck,
  Target,
  Flame,
  Calendar,
  Building2,
  CheckCircle,
  ArrowRight,
  Code2,
  Sparkles,
  Layers,
  MapPin,
} from "lucide-react";

function PillarIcon({ icon }: { icon: AboutPillar["icon"] }) {
  switch (icon) {
    case "flame":
      return <Flame className="w-5 h-5" />;
    case "target":
      return <Target className="w-5 h-5" />;
    case "shield":
      return <ShieldCheck className="w-5 h-5" />;
    case "sparkles":
      return <Sparkles className="w-5 h-5" />;
    case "layers":
      return <Layers className="w-5 h-5" />;
    case "code":
    default:
      return <Code2 className="w-5 h-5" />;
  }
}

export function AboutView({
  profile,
  about,
  educationList = [],
  previewMode = false,
}: {
  profile: Profile;
  about: AboutContentConfig;
  educationList?: Education[];
  previewMode?: boolean;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Header Title */}
      <Reveal className="space-y-4 text-center sm:text-left border-b border-border pb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Personal Brand & Philosophy</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
          <SplitText
            text={about.headline || "About Me"}
            mode="words"
            trigger="mount"
            delay={0.08}
            stagger={0.06}
          />
        </h1>
        <p className="text-base sm:text-lg text-muted max-w-2xl font-mono">
          &ldquo;{profile.brand_statement}&rdquo; — {about.subtitle}
        </p>
      </Reveal>

      {/* Profile Portrait + Narrative & Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <Reveal className="md:col-span-2 space-y-6 text-foreground/90 leading-relaxed text-base">
          {(about.portrait_url || profile.avatar_url) && (
            <div className="flex items-center gap-5 p-4 rounded-2xl border border-border bg-card">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#00E5FF]/30 bg-black shrink-0">
                <Image
                  src={about.portrait_url || profile.avatar_url!}
                  alt={profile.full_name}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-foreground truncate">
                  {profile.full_name}
                </h2>
                <p className="text-xs sm:text-sm font-mono text-[#00E5FF]">
                  {profile.title}
                </p>
                {profile.short_intro && (
                  <p className="text-xs text-muted mt-1 line-clamp-2">
                    {profile.short_intro}
                  </p>
                )}
              </div>
            </div>
          )}

          <h2 className="text-2xl font-bold text-foreground">
            {about.narrative_heading}
          </h2>
          <p className="text-foreground/90">{profile.bio}</p>

          {about.secondary_paragraphs.map((paragraph, idx) => (
            <p key={idx} className="text-muted">
              {paragraph}
            </p>
          ))}

          {/* Professional Interests */}
          {about.interests.length > 0 && (
            <div className="pt-4 space-y-3">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted">
                Professional Interests
              </h3>
              <div className="flex flex-wrap gap-2">
                {about.interests.map((interest, idx) => (
                  <span
                    key={`${interest}-${idx}`}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#0066FF]/10 text-[#00E5FF] border border-[#0066FF]/30"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Featured Expertise / Skills Tags */}
          {about.expertise_tags.length > 0 && (
            <div className="pt-2 space-y-3">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted">
                Core Expertise
              </h3>
              <div className="flex flex-wrap gap-2">
                {about.expertise_tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="px-3 py-1 rounded-lg text-xs font-mono bg-card border border-border text-foreground/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Reveal>

        {/* Quick Highlights & Location Card */}
        <Reveal delay={0.12} className="space-y-6">
          {about.highlights.length > 0 && (
            <div className="rounded-2xl elevated-card p-6 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted font-mono">
                Key Highlights
              </h3>
              <ul className="space-y-3 text-sm">
                {about.highlights.map((item) => (
                  <li key={item.id} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                    <span className="text-muted">
                      <strong className="text-foreground">{item.label}</strong>
                      {item.detail ? ` — ${item.detail}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-[#0066FF]/35 bg-gradient-to-br from-[#0066FF]/10 to-card p-6 space-y-2">
            <span className="text-xs font-mono font-semibold text-[#00E5FF] uppercase inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Location
            </span>
            <p className="text-sm font-semibold text-foreground">
              {profile.location}
            </p>
            {about.location_note && (
              <p className="text-xs text-muted leading-relaxed">
                {about.location_note}
              </p>
            )}
          </div>
        </Reveal>
      </div>

      {/* Education Timeline */}
      {!previewMode && (
        <div className="space-y-8 border-t border-border pt-12">
          <Reveal className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Formal Education
              </h2>
              <p className="text-xs text-muted font-mono">
                Academic foundation and computer science fundamentals
              </p>
            </div>
          </Reveal>

          {educationList.length > 0 ? (
            <TimelineSpine className="space-y-8">
              {educationList.map((edu, idx) => (
                <Reveal key={edu.id} delay={idx * 0.08} className="relative group">
                  <div className="absolute -left-[31px] sm:-left-[39px] top-6 w-4 h-4 rounded-full bg-background border-2 border-[#00E5FF] group-hover:scale-125 group-hover:bg-[#0066FF] transition-all shadow-[0_0_12px_rgba(0,229,255,0.4)]" />
                  <div className="p-6 sm:p-8 rounded-2xl elevated-card space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                          {edu.current_status || "In Progress"}
                        </span>
                        <h3 className="text-xl font-bold text-foreground mt-2">
                          {edu.degree}
                        </h3>
                        <p className="text-sm font-medium text-[#00E5FF] flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-4 h-4 text-[#0066FF]" />
                          <span>{edu.institution}</span>
                        </p>
                        {edu.department && (
                          <p className="text-xs font-mono text-muted mt-0.5">
                            {edu.department}
                          </p>
                        )}
                      </div>

                      <div className="text-xs font-mono text-muted flex items-center gap-1 self-start sm:self-auto">
                        <Calendar className="w-4 h-4 text-[#0066FF]" />
                        <span>{edu.start_year} – {edu.graduation_year}</span>
                      </div>
                    </div>

                    {edu.description && (
                      <p className="text-sm text-muted leading-relaxed pt-2">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </TimelineSpine>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
              No education entries published yet.
            </div>
          )}
        </div>
      )}

      {/* Core Pillars / Strengths */}
      {about.pillars.length > 0 && (
        <div className="space-y-8 border-t border-border pt-12">
          <Reveal>
            <h2 className="text-2xl font-bold text-foreground">
              Core Engineering Strengths
            </h2>
            <p className="text-xs text-muted font-mono mt-1">
              Guiding standards embedded in every software initiative
            </p>
          </Reveal>

          <StaggerGrid stagger={0.08} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {about.pillars.map((pillar) => (
              <StaggerItem key={pillar.id}>
                <div className="h-full p-6 rounded-2xl elevated-card space-y-3 hover:-translate-y-1">
                  <div className="w-10 h-10 rounded-xl bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 flex items-center justify-center">
                    <PillarIcon icon={pillar.icon} />
                  </div>
                  <h3 className="font-bold text-base text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      )}

      {/* CTA */}
      <Reveal className="pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-foreground text-lg">{about.cta_title}</h3>
          <p className="text-xs text-muted">{about.cta_subtitle}</p>
        </div>
        {previewMode ? (
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-electric font-semibold text-xs opacity-90">
            <span>Reach Out Directly</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        ) : (
          <Magnetic strength={0.2}>
            <TransitionLink
              href="/contact"
              transitionLabel="Contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-electric font-semibold text-xs hover:-translate-y-0.5 group"
            >
              <span>Reach Out Directly</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </TransitionLink>
          </Magnetic>
        )}
      </Reveal>
    </div>
  );
}
