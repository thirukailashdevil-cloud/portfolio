"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBranding } from "@/components/branding/BrandingProvider";
import { MOTION_EASE } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";

const LOADER_SESSION_KEY = "rn_tk_preloader_v2";

/**
 * Full-screen cinematic preloader for R.N. THIRUKAILASH.
 * Sequence:
 *  1. Pure black backdrop with subtle ambient blue glow
 *  2. Dynamic logo reveal inside electric-blue / cyan frame
 *  3. Letter-by-letter reveal of R.N. THIRUKAILASH
 *  4. Smooth animated progress bar + percentage readout (00% -> 100%)
 *  5. Upward curtain-wipe exit revealing the hero underneath
 * Plays once per session and respects prefers-reduced-motion.
 */
export function BrandLoader() {
  const { branding } = useBranding();
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return;

    // Never show full-screen public preloader on admin console routes
    if (window.location.pathname.startsWith("/admin")) return;

    try {
      if (window.sessionStorage.getItem(LOADER_SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      return;
    }

    let rafId = 0;
    let startTime = 0;
    const durationMs = 1150;
    const startRaf = window.requestAnimationFrame(() => {
      setPhase("loading");
      startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const ratio = Math.min(1, elapsed / durationMs);
        // Smooth ease-out curve for the visual percentage readout
        const eased = 1 - Math.pow(1 - ratio, 2.6);
        setProgress(Math.round(eased * 100));

        if (ratio < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          window.setTimeout(() => setPhase("done"), 180);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    });

    return () => {
      window.cancelAnimationFrame(startRaf);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const monogram = (branding.logo_text || "RT").slice(0, 3).toUpperCase();
  const displayName = BRAND_NAME;
  const letters = Array.from(displayName);

  return (
    <AnimatePresence>
      {phase === "loading" && (
        <motion.div
          key="rn-tk-preloader"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: MOTION_EASE.inOut }}
          className="fixed inset-0 z-[120] bg-black flex flex-col items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Ambient radial lighting + engineering grid */}
          <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />
          <div className="absolute w-[520px] h-[520px] rounded-full bg-[#0066FF]/15 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#0066FF] via-[#00E5FF] to-[#0066FF]" />

          <div className="relative z-10 flex flex-col items-center gap-7 px-6 text-center">
            {/* Dynamic Logo Reveal */}
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: MOTION_EASE.out }}
              className="relative flex items-center justify-center"
            >
              {/* Subtle pulsing ring */}
              <motion.div
                initial={{ scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1.38, opacity: 0 }}
                transition={{ duration: 1.1, repeat: Infinity, ease: MOTION_EASE.out }}
                className="absolute inset-0 rounded-2xl border border-[#00E5FF]/45"
              />

              {branding.logo_url ? (
                <div className="p-4 rounded-2xl bg-[#0D1117] border border-[#00E5FF]/30 shadow-[0_0_50px_-10px_rgba(0,102,255,0.65)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={branding.logo_url}
                    alt=""
                    className="h-16 sm:h-20 w-auto max-w-[180px] object-contain"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#00E5FF] p-[2px] shadow-[0_0_50px_-8px_rgba(0,102,255,0.8)]">
                  <div className="w-full h-full rounded-[14px] bg-black flex items-center justify-center font-mono font-black text-3xl sm:text-4xl">
                    <span className="text-white">{monogram[0] || "R"}</span>
                    <span className="text-[#00E5FF] -ml-1">{monogram[1] || "T"}</span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Letter-by-letter Brand Reveal */}
            <div className="space-y-2">
              <div className="flex flex-wrap justify-center overflow-hidden text-xl sm:text-3xl font-black tracking-[0.18em] text-white">
                {letters.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.44,
                      delay: 0.16 + idx * 0.025,
                      ease: MOTION_EASE.out,
                    }}
                    className={char === "." ? "text-[#00E5FF]" : ""}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.48, ease: MOTION_EASE.out }}
                className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#8B949E]"
              >
                {branding.tagline || "Discipline Beyond Code"}
              </motion.p>
            </div>

            {/* Progress Bar & Counter */}
            <div className="w-56 sm:w-64 space-y-2">
              <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0066FF] to-[#00E5FF] transition-[width] duration-75 ease-out shadow-[0_0_12px_rgba(0,229,255,0.8)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#8B949E] tracking-widest uppercase">
                <span>Initializing</span>
                <span className="text-[#00E5FF] tabular-nums">
                  {String(progress).padStart(2, "0")}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
