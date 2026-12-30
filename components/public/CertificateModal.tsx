"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Achievement } from "@/lib/db/types";
import { Award, Calendar, Building2, ExternalLink, X, Shield, Sparkles } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export function CertificateModal({ achievement }: { achievement: Achievement }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setIsOpen(true)}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.25, ease: MOTION_EASE.out }}
        className="w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-2xl group"
      >
        <div className="h-full rounded-2xl border border-border bg-card/60 backdrop-blur-md p-6 transition-colors duration-300 group-hover:border-primary/50 group-hover:shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                {achievement.category}
              </span>
              <span className="text-xs font-mono text-muted flex items-center gap-1 shrink-0">
                <Calendar className="w-3.5 h-3.5" />
                {achievement.date}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span>{achievement.title}</span>
              </h3>
              <p className="text-xs font-medium text-muted mt-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{achievement.organization}</span>
              </p>
            </div>

            <p className="text-sm text-muted leading-relaxed line-clamp-3">
              {achievement.description}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-primary">
            <span className="animated-underline">View Certificate / Details</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </motion.button>

      {/* Animated Certificate Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={achievement.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: MOTION_EASE.out }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl border border-border bg-muted-background text-muted hover:text-foreground transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3 pr-10">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono font-semibold uppercase text-emerald-500 tracking-wider">
                      {achievement.category}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                      {achievement.title}
                    </h2>
                  </div>
                </div>

                {achievement.certificate_url ? (
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border bg-slate-950">
                    <Image
                      src={achievement.certificate_url}
                      alt={achievement.title}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 640px"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-bold text-white">
                      Recognition Credential Summary
                    </h4>
                    <p className="text-xs font-mono text-slate-300">
                      Conferred by {achievement.organization} • {achievement.date}
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted font-mono">
                    Achievement Summary
                  </h4>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                    {achievement.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>Organization: {achievement.organization}</span>
                  <span>Date: {achievement.date}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
