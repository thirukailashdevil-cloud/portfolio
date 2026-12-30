"use client";

import React from "react";
import Link from "next/link";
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
        className="max-w-md w-full text-center space-y-6 rounded-3xl border border-border bg-card/70 backdrop-blur-xl p-10 shadow-xl"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-primary">
            Error 404
          </span>
          <h1 className="text-3xl font-black text-foreground tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            The page or project you are looking for does not exist or is no longer published.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </motion.div>
    </div>
  );
}
