"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, X, DatabaseZap } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export function AnimatedFeedback({
  feedback,
  onDismiss,
}: {
  feedback: { type: "success" | "error"; text: string } | null;
  onDismiss?: () => void;
}) {
  return (
    <AnimatePresence mode="wait">
      {feedback && (
        <motion.div
          key={`${feedback.type}-${feedback.text}`}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.22, ease: MOTION_EASE.snappy }}
          className={`p-4 rounded-xl text-xs flex items-center justify-between gap-3 border ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function UploadProgressBar({
  progress,
  label = "Uploading asset...",
}: {
  progress: number | null;
  label?: string;
}) {
  return (
    <AnimatePresence>
      {progress !== null && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="space-y-1.5 w-full"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-muted">
            <span>{label}</span>
            <span className="tabular-nums text-primary font-semibold">{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted-background overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AnimatedModal({
  open,
  onClose,
  title,
  maxWidthClass = "max-w-2xl",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: MOTION_EASE.out }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${maxWidthClass} rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto`}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-xl border border-border bg-muted-background/60 text-muted hover:text-foreground transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
            {title && (
              <h3 className="text-lg sm:text-xl font-bold text-foreground mb-5 pr-10">
                {title}
              </h3>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AdminErrorState({
  title = "Database Error",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 flex items-start gap-3.5 text-rose-600 dark:text-rose-400">
      <DatabaseZap className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="space-y-1 text-xs">
        <h3 className="font-bold text-sm">{title}</h3>
        <p className="leading-relaxed opacity-90">{message}</p>
        <p className="text-[11px] font-mono opacity-75 pt-1">
          Verify Supabase migrations, RLS policies, and environment variables.
        </p>
      </div>
    </div>
  );
}
