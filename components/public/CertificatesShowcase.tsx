"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { Achievement } from "@/lib/db/types";
import { Reveal } from "@/components/motion/Reveal";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import { Award, ShieldCheck, X, Sparkles } from "lucide-react";

/**
 * Mirrors the video's "Certificates" section:
 *  - Centered blue->violet gradient heading + subtitle
 *  - Animated pill tab switcher built from real achievement categories
 *  - 3-column certificate preview cards + interactive lightbox modal
 */
export function CertificatesShowcase({ achievements }: { achievements: Achievement[] }) {
  const categories = useMemo(() => {
    const uniq = Array.from(new Set(achievements.map((a) => a.category).filter(Boolean)));
    return uniq.length > 1 ? ["All", ...uniq] : [];
  }, [achievements]);

  const [activeTab, setActiveTab] = useState<string>("All");
  const [selected, setSelected] = useState<Achievement | null>(null);

  const visible = useMemo(() => {
    if (activeTab === "All") return achievements;
    return achievements.filter((a) => a.category === activeTab);
  }, [achievements, activeTab]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  if (achievements.length === 0) return null;

  return (
    <section id="achievements" className="py-20 scroll-mt-20 lg:pr-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <Reveal className="text-center space-y-3">
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight text-brand-gradient">
            Certificates
          </h2>
          <p className="text-xs sm:text-sm text-muted max-w-xl mx-auto">
            Explore my verified honors and achievements — click any card to inspect details.
          </p>

          {categories.length > 0 && (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 pt-3">
              {categories.map((cat) => {
                const active = activeTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveTab(cat)}
                    className={`relative px-5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : "text-muted border border-border bg-card hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cert-active-tab"
                        transition={MOTION_SPRING.indicator}
                        style={{
                          background: "linear-gradient(90deg, var(--primary) 0%, var(--violet) 100%)",
                        }}
                        className="absolute inset-0 rounded-xl shadow-lg -z-10"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Reveal>

        <motion.div
          layout
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            visible.length === 2 ? "lg:grid-cols-2 max-w-4xl mx-auto" : "lg:grid-cols-3"
          } gap-6`}
        >
          <AnimatePresence mode="popLayout">
            {visible.map((ach) => {
              const showImg =
                ach.certificate_url &&
                !ach.certificate_url.startsWith("private:") &&
                !ach.certificate_url.toLowerCase().endsWith(".pdf");

              return (
                <motion.button
                  layout
                  key={ach.id}
                  type="button"
                  onClick={() => setSelected(ach)}
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.28, ease: MOTION_EASE.out }}
                  className="text-left rounded-2xl border border-border bg-card/90 p-3.5 space-y-3.5 elevated-card group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-gradient-to-br from-background-alt via-card to-muted-background border border-border flex flex-col items-center justify-center p-5 text-center">
                    {showImg ? (
                      <Image
                        src={ach.certificate_url!}
                        alt={ach.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="space-y-2.5">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent)]/12 border border-[var(--accent)]/35 text-[var(--accent-text)] flex items-center justify-center">
                          <Award className="w-7 h-7" />
                        </div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted block">
                          {ach.category}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="text-center pb-1 space-y-1 px-2">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-[#00E5FF] transition-colors line-clamp-1">
                      {ach.title}
                    </h3>
                    <p className="text-[11px] text-muted line-clamp-1">
                      {ach.organization} • {ach.date}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modal Preview */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.26, ease: MOTION_EASE.out }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-3xl border border-border bg-card text-foreground p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close certificate preview"
                className="absolute top-5 right-5 p-2 rounded-xl border border-border bg-background-alt text-foreground hover:text-[var(--accent-text)]"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 pr-10">
                <div className="w-11 h-11 rounded-2xl bg-[var(--violet)]/15 border border-[var(--violet)]/35 text-[var(--violet)] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-text)]">
                    {selected.category}
                  </span>
                  <h3 className="text-xl font-black text-foreground">{selected.title}</h3>
                </div>
              </div>

              {selected.certificate_url &&
              !selected.certificate_url.startsWith("private:") &&
              !selected.certificate_url.toLowerCase().endsWith(".pdf") ? (
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border bg-background-alt">
                  <Image
                    src={selected.certificate_url}
                    alt={selected.title}
                    fill
                    className="object-contain"
                    sizes="600px"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-background-alt p-8 text-center space-y-2">
                  <Sparkles className="w-7 h-7 text-[var(--accent-text)] mx-auto" />
                  <p className="text-xs font-mono text-muted">
                    {selected.organization} • {selected.date}
                  </p>
                </div>
              )}

              <p className="text-sm text-foreground/90 leading-relaxed">{selected.description}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
