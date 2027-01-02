"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Skill, SkillCategory } from "@/lib/db/types";
import { FloatingSkillsConstellation } from "@/components/public/FloatingSkillsConstellation";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { MOTION_EASE } from "@/lib/motion";

/**
 * Mirrors the video's "My Skills" section:
 *  - Gradient heading & subtitle
 *  - Signature floating tech icon constellation canvas
 *  - 4-column category cards with animated Cyan -> Electric Blue -> Violet bars
 *    (NO fake percentage numbers — displays real Featured / Active labels!)
 */
export function SkillsMatrixSection({
  skills,
  categories,
  title = "My Skills",
  subtitle = "Technical expertise blended with creativity — explore my core competencies below.",
}: {
  skills: Skill[];
  categories: SkillCategory[];
  title?: string;
  subtitle?: string;
}) {
  const grouped = categories
    .map((cat) => ({
      ...cat,
      items: skills.filter(
        (s) => s.category_id === cat.id || s.category_name === cat.name
      ),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <section id="skills" className="py-20 scroll-mt-20 lg:pr-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <Reveal className="text-center space-y-2.5 max-w-2xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">
            {title.includes(" ") ? (
              <>
                <span className="text-foreground">{title.split(" ")[0]} </span>
                <span className="text-brand-gradient">
                  {title.split(" ").slice(1).join(" ")}
                </span>
              </>
            ) : (
              <span className="text-brand-gradient">{title}</span>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-muted">{subtitle}</p>
        </Reveal>

        {/* Floating Constellation Canvas */}
        <Reveal>
          <FloatingSkillsConstellation skills={skills} />
        </Reveal>

        {/* Category Progress-Bar Cards Grid */}
        {grouped.length > 0 && (
          <StaggerGrid
            stagger={0.07}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2"
          >
            {grouped.map((group) => (
              <StaggerItem key={group.id} className="h-full">
                <div className="h-full rounded-2xl border border-border bg-card/85 p-5 space-y-4 hover:border-[#00E5FF]/40 transition-colors">
                  <h3 className="text-sm font-bold text-[var(--accent-text)] text-center tracking-tight">
                    {group.name}
                  </h3>

                  <div className="space-y-3">
                    {group.items.map((skill, idx) => (
                      <div key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-foreground truncate">
                            {skill.name}
                          </span>
                          <span
                            className={`text-[10px] font-mono shrink-0 ${
                              skill.is_featured
                                ? "text-[var(--accent-text)]"
                                : "text-muted"
                            }`}
                          >
                            {skill.is_featured ? "Core" : "Active"}
                          </span>
                        </div>
                        <div className="h-[6px] w-full rounded-full bg-foreground/10 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                              duration: 0.75,
                              delay: Math.min(0.35, idx * 0.06),
                              ease: MOTION_EASE.out,
                            }}
                            style={{
                              width: skill.is_featured ? "100%" : "76%",
                              transformOrigin: "left",
                              background:
                                "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
                            }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
