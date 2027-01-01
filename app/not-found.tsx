"use client";

import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: MOTION_EASE.out }}
        className="max-w-md w-full text-center space-y-6 rounded-3xl border border-border bg-card p-10 shadow-[0_24px_80px_-24px_rgba(0,102,255,0.35)]"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0066FF]/15 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF]">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#00E5FF]">
            Error 404
          </span>
          <h1 className="text-3xl font-black text-foreground tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            The page or project you are looking for does not exist or is no longer published.
          </p>
        </div>
        <TransitionLink
          href="/"
          transitionLabel="Home"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-electric text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </TransitionLink>
      </motion.div>
    </div>
  );
}
