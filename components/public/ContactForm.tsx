"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { submitContactFormAction } from "@/lib/actions/contact";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export function ContactForm({ fallbackEmail = "thirukailashdevil@gmail.com" }: { fallbackEmail?: string }) {
  const [loading, setLoading] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const startedAtRef = useRef<number>(0);
  const submittingRef = useRef(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;

    submittingRef.current = true;
    setLoading(true);
    setStatus({ type: "idle" });

    const form = e.currentTarget;
    const formData = new FormData(form);
    if (startedAtRef.current > 0) {
      formData.set("form_started_at", String(startedAtRef.current));
    }

    try {
      const result = await submitContactFormAction(formData);
      if (result.success) {
        setStatus({
          type: "success",
          message: result.message || "Your message has been saved to the inbox.",
        });
        form.reset();
        setMessageLength(0);
        startedAtRef.current = Date.now();
      } else {
        setStatus({
          type: "error",
          message: result.error || "Failed to save your message. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "An unexpected network error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate={false}>
      {/* Honeypot field for bot spam prevention */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website">Do not fill this out</label>
        <input
          type="text"
          id="company_website"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Animated Success / Error Feedback */}
      <AnimatePresence mode="wait">
        {status.type === "success" && (
          <motion.div
            key="contact-success"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: MOTION_EASE.out }}
            className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-start gap-3"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">{status.message}</p>
          </motion.div>
        )}

        {status.type === "error" && (
          <motion.div
            key="contact-error"
            role="alert"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: MOTION_EASE.out }}
            className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400 flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <p>{status.message}</p>
              <p className="text-xs opacity-90">
                Direct email:{" "}
                <a href={`mailto:${fallbackEmail}`} className="underline font-semibold">
                  {fallbackEmail}
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label htmlFor="full_name" className="text-xs font-semibold text-foreground">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            disabled={loading}
            placeholder="e.g. Priya Sharma"
            className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm text-foreground placeholder:text-muted transition-all duration-200 disabled:opacity-60"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-xs font-semibold text-foreground">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            minLength={5}
            maxLength={254}
            disabled={loading}
            placeholder="e.g. priya@company.com"
            className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm text-foreground placeholder:text-muted transition-all duration-200 disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="subject" className="text-xs font-semibold text-foreground">
          Subject <span className="text-rose-500">*</span>
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          minLength={3}
          maxLength={200}
          disabled={loading}
          placeholder="e.g. Internship Opportunity / Full-Stack Project Inquiry"
          className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm text-foreground placeholder:text-muted transition-all duration-200 disabled:opacity-60"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="message" className="text-xs font-semibold text-foreground">
            Your Message <span className="text-rose-500">*</span>
          </label>
          <span className="text-[11px] font-mono text-muted tabular-nums">
            {messageLength} / 5000
          </span>
        </div>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={5000}
          disabled={loading}
          onChange={(e) => setMessageLength(e.target.value.length)}
          placeholder="Describe your project, internship opportunity, or question..."
          className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm text-foreground placeholder:text-muted resize-y transition-all duration-200 disabled:opacity-60"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={loading ? undefined : { y: -1 }}
          whileTap={loading ? undefined : { scale: 0.98 }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary-hover shadow-lg shadow-sky-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Message...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span>Send Message</span>
            </>
          )}
        </motion.button>
        <p className="text-[11px] text-muted">
          Messages are stored securely in the portfolio inbox for direct review.
        </p>
      </div>
    </form>
  );
}
