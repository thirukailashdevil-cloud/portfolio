"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { RTLogo } from "@/components/ui/RTLogo";
import { updateAdminPasswordAction } from "@/lib/actions/auth";
import { AnimatedFeedback } from "@/components/admin/AdminFeedback";
import { Lock, Eye, EyeOff, Loader2, KeyRound, ArrowLeft } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateAdminPasswordAction(formData);

    if (res.success) {
      setFeedback({ type: "success", text: res.message || "Password updated!" });
      setTimeout(() => {
        router.push("/admin/dashboard");
        router.refresh();
      }, 1200);
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to update password." });
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black relative overflow-hidden ambient-canvas">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[360px] bg-[#0066FF]/15 blur-[130px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: MOTION_EASE.out }}
        className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0D1117]/95 backdrop-blur-xl p-8 sm:p-10 shadow-[0_32px_90px_-24px_rgba(0,102,255,0.4)] relative z-10 space-y-6"
      >
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <RTLogo size="lg" href="" showWordmark={false} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Set New Password
            </h1>
            <p className="text-xs text-[#8B949E] font-mono mt-1">
              Thirukailash.R.N. • Minimum 8 characters
            </p>
          </div>
        </div>

        <AnimatedFeedback feedback={feedback} />

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="new-password" className="text-xs font-semibold text-foreground">
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="new-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="confirm-password" className="text-xs font-semibold text-foreground">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Repeat password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl btn-electric font-bold text-xs disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            <span>Update Password</span>
          </button>
        </form>

        <div className="pt-4 border-t border-border text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
