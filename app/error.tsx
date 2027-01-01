"use client";

import React, { useEffect } from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/error] Unhandled render error:", error.digest || error.message);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: MOTION_EASE.out }}
        className="max-w-md w-full text-center space-y-6 rounded-3xl border border-rose-500/35 bg-card p-10 shadow-2xl"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-foreground tracking-tight">
            Something Went Wrong
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            An unexpected error occurred while loading this view. Please try again.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-electric text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
          <TransitionLink
            href="/"
            transitionLabel="Home"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-background-alt text-xs font-semibold text-foreground hover:border-[#00E5FF]/50 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </TransitionLink>
        </div>
      </motion.div>
    </div>
  );
}
