"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Experience } from "@/lib/db/types";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Calendar, Building2, ArrowRight, Briefcase } from "lucide-react";

/**
 * Uses the video's "My Thoughts" 2-column horizontal visual card aesthetic
 * to showcase REAL Supabase Experience & Leadership records (zero invented blog posts).
 */
export function HighlightsShowcase({ experiences }: { experiences: Experience[] }) {
  if (experiences.length === 0) return null;

  return (
    <section id="experience" className="py-20 scroll-mt-20 lg:pr-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <Reveal>
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">
            <span className="text-foreground">My </span>
            <span className="text-brand-gradient">Experience</span>
          </h2>
        </Reveal>

        <StaggerGrid stagger={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {experiences.map((exp, idx) => (
            <StaggerItem key={exp.id} className="h-full">
              <motion.article
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
                className="h-full rounded-2xl border border-border bg-card/85 overflow-hidden elevated-card flex flex-col"
              >
                {/* Atmospheric editorial header mirroring video card artwork */}
                <div
                  className={`relative px-7 py-10 overflow-hidden border-b border-border ${
                    idx % 2 === 0
                      ? "bg-gradient-to-br from-[#061826] via-[#0B1220] to-[#000000]"
                      : "bg-gradient-to-br from-[#170F2E] via-[#0D1117] to-[#000000]"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-[65px] ${
                      idx % 2 === 0 ? "bg-[#00E5FF]/20" : "bg-[#8B5CF6]/22"
                    }`}
                  />
                  <div className="relative z-10 space-y-2 text-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono uppercase tracking-widest text-[#00E5FF]">
                      <Briefcase className="w-3 h-3" />
                      {exp.employment_type}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase leading-snug">
                      {exp.position}
                    </h3>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#00E5FF]" />
                        {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-foreground/80">
                        <Building2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                        {exp.organization}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-3">
                      {exp.description}
                    </p>
                  </div>

                  <TransitionLink
                    href="/experience"
                    transitionLabel="Experience"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00B8D4] dark:text-[#00E5FF] hover:underline group"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </TransitionLink>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
