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
        className="w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-2xl group"
      >
        <div className="h-full rounded-2xl elevated-card p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                {achievement.category}
              </span>
              <span className="text-xs font-mono text-muted flex items-center gap-1 shrink-0">
                <Calendar className="w-3.5 h-3.5 text-[#0066FF]" />
                {achievement.date}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-foreground group-hover:text-[#00E5FF] transition-colors flex items-center gap-2">
                <Award className="w-5 h-5 text-[#00E5FF] shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span>{achievement.title}</span>
              </h3>
              <p className="text-xs font-medium text-muted mt-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                <span>{achievement.organization}</span>
              </p>
            </div>

            <p className="text-sm text-muted leading-relaxed line-clamp-3">
              {achievement.description}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-[#00E5FF]">
            <span className="animated-underline">View Certificate / Details</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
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
              className="relative w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0D1117] p-6 sm:p-8 shadow-[0_32px_90px_-20px_rgba(0,102,255,0.45)] max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl border border-white/10 bg-[#05070A] text-muted hover:text-[#00E5FF] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-3 pr-10">
                  <div className="w-12 h-12 rounded-2xl bg-[#0066FF]/15 border border-[#0066FF]/35 flex items-center justify-center text-[#00E5FF] shrink-0">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono font-semibold uppercase text-[#00E5FF] tracking-wider">
                      {achievement.category}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      {achievement.title}
                    </h2>
                  </div>
                </div>

                {achievement.certificate_url ? (
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/10 bg-black">
                    <Image
                      src={achievement.certificate_url}
                      alt={achievement.title}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 640px"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#00E5FF]/25 bg-gradient-to-br from-black via-[#05070A] to-[#0066FF]/10 p-8 text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF]">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-bold text-white">
                      Recognition Credential Summary
                    </h4>
                    <p className="text-xs font-mono text-[#8B949E]">
                      Conferred by {achievement.organization} • {achievement.date}
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] font-mono">
                    Achievement Summary
                  </h4>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    {achievement.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8B949E]">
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
