"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBranding } from "@/components/branding/BrandingProvider";
import { MOTION_EASE } from "@/lib/motion";

const LOADER_SESSION_KEY = "tk_rn_intro_seen_v1";

/**
 * Lightweight, dynamic-logo initial loading transition.
 * - Uses the live Supabase branding logo (with RT monogram fallback).
 * - Plays once per browser session (~550ms) and respects prefers-reduced-motion.
 * - Never blocks SSR HTML from rendering for SEO or screen readers.
 */
export function BrandLoader() {
  const { branding } = useBranding();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return;

    try {
      if (window.sessionStorage.getItem(LOADER_SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      return;
    }

    const raf = window.requestAnimationFrame(() => setShow(true));
    const timer = window.setTimeout(() => setShow(false), 600);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  const monogram = (branding.logo_text || "RT").slice(0, 3).toUpperCase();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="brand-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.42, ease: MOTION_EASE.inOut }}
          className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center gap-5 pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.34, ease: MOTION_EASE.out }}
            className="relative flex items-center justify-center"
          >
            {/* Subtle cyan/electric-blue ambient ring */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0.4 }}
              animate={{ scale: 1.28, opacity: 0 }}
              transition={{ duration: 0.65, ease: MOTION_EASE.out }}
              className="absolute inset-0 rounded-2xl border border-[#00E5FF]/50"
            />

            {branding.logo_url ? (
              <div className="p-3 rounded-2xl bg-[#0D1117] border border-white/10 shadow-[0_0_40px_-10px_rgba(0,102,255,0.55)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={branding.logo_url}
                  alt=""
                  className="h-14 w-auto max-w-[160px] object-contain"
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#00E5FF] p-[1.5px] shadow-[0_0_40px_-8px_rgba(0,102,255,0.75)]">
                <div className="w-full h-full rounded-[14px] bg-black flex items-center justify-center font-mono font-black text-2xl">
                  <span className="text-white">{monogram[0] || "R"}</span>
                  <span className="text-[#00E5FF] -ml-0.5">{monogram[1] || "T"}</span>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1, ease: MOTION_EASE.out }}
            className="text-center space-y-2"
          >
            <p className="text-sm font-bold tracking-tight text-white">
              {branding.site_name || "Thirukailash.R.N."}
            </p>
            <div className="w-28 h-[2px] mx-auto bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, ease: MOTION_EASE.inOut }}
                className="h-full origin-left bg-gradient-to-r from-[#0066FF] to-[#00E5FF]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
