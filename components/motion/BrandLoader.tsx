"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

const LOADER_SESSION_KEY = "rn_tk_preloader_v3";

const STATUS_LINES = [
  "Designing possibilities...",
  "Preparing R.N. THIRUKAILASH...",
  "Ready to explore...",
];

/**
 * Full-screen intro preloader matching the reference video sequence:
 *  - Pure black backdrop
 *  - Glowing white uppercase headline: WELCOME TO MY WORLD
 *  - Thin centered Cyan -> Electric Blue -> Violet progress bar
 *  - Moving globe indicator gliding beneath the track
 *  - Subtle cycling caption -> smooth fade/scale reveal into Hero
 */
export function BrandLoader() {
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return;

    // Never show public preloader on admin console routes
    if (window.location.pathname.startsWith("/admin")) return;

    try {
      if (window.sessionStorage.getItem(LOADER_SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      return;
    }

    let rafId = 0;
    let startTime = 0;
    const durationMs = 1450;

    const startRaf = window.requestAnimationFrame(() => {
      setPhase("loading");
      startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const ratio = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - ratio, 2.2);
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

  const statusText =
    progress < 40
      ? STATUS_LINES[0]
      : progress < 82
      ? STATUS_LINES[1]
      : STATUS_LINES[2];

  return (
    <AnimatePresence>
      {phase === "loading" && (
        <motion.div
          key="welcome-world-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.65, ease: MOTION_EASE.inOut }}
          className="fixed inset-0 z-[120] bg-black flex flex-col items-center justify-center overflow-hidden px-6"
          aria-hidden="true"
        >
          {/* Subtle ambient radial vignette */}
          <div className="absolute w-[620px] h-[280px] rounded-full bg-gradient-to-r from-[#00E5FF]/10 via-[#3B82F6]/10 to-[#8B5CF6]/12 blur-[120px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-6 w-full max-w-3xl">
            <motion.h1
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: MOTION_EASE.out }}
              className="text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.06em] text-white glow-text-white uppercase select-none"
            >
              Welcome to My World
            </motion.h1>

            {/* Centered Thin Gradient Progress Bar + Moving Globe */}
            <div className="w-full max-w-xs sm:max-w-md space-y-3">
              <div className="relative">
            <div className="h-[4px] w-full bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-75 ease-out"
                style={{
                  width: `${progress}%`,
                  background:
                    "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
                }}
              />
            </div>
                {/* Small glowing globe gliding beneath progress fill */}
                <div
                  className="absolute -bottom-6 -translate-x-1/2 transition-[left] duration-75 ease-out text-[#00E5FF] drop-shadow-[0_0_8px_rgba(0,229,255,0.9)]"
                  style={{ left: `${Math.max(4, Math.min(96, progress))}%` }}
                >
                  <Globe className="w-3.5 h-3.5" />
                </div>
              </div>

              <motion.p
                key={statusText}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ duration: 0.28 }}
                className="pt-5 text-xs font-mono tracking-wide text-[#8B949E]"
              >
                {statusText}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
