"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { RTLogo } from "@/components/ui/RTLogo";
import { loginAdminAction, requestPasswordResetAction } from "@/lib/actions/auth";
import { sanitizeRedirectPath } from "@/lib/env";
import { MOTION_EASE } from "@/lib/motion";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "Access denied. This account is not listed in admin_users.",
  auth_callback_failed: "Authentication callback failed or expired. Please try again.",
  missing_auth_code: "Missing authentication code in callback URL.",
  supabase_unconfigured:
    "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
};

export function AdminLoginClient({
  nextPath,
  initialError,
  resetSuccess,
  supabaseConfigured,
  publicSiteUrl = "/",
}: {
  nextPath?: string;
  initialError?: string;
  resetSuccess?: boolean;
  supabaseConfigured: boolean;
  publicSiteUrl?: string;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError ? ERROR_MESSAGES[initialError] || "Sign-in failed. Please try again." : null
  );
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(
    resetSuccess ? "Password updated successfully. Sign in with your new password." : null
  );

  const safeNext = sanitizeRedirectPath(nextPath, "/admin/dashboard");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await loginAdminAction(formData);

    if (result.success) {
      router.push(safeNext);
      router.refresh();
    } else {
      setError(result.error || "Sign-in failed. Verify your credentials.");
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await requestPasswordResetAction(formData);

    if (result.success) {
      setResetMessage(
        result.message || "If an admin account exists, a reset link has been sent."
      );
    } else {
      setError(result.error || "Failed to request password reset.");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: MOTION_EASE.out }}
        className="w-full max-w-md rounded-3xl border border-border bg-card/85 backdrop-blur-xl p-8 sm:p-10 shadow-2xl relative z-10 space-y-7"
      >
        {/* Top Monogram and Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <RTLogo size="lg" href="" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground tracking-tight">
              {resetMode ? "Password Recovery" : "Administrator Sign In"}
            </h1>
            <p className="text-xs text-muted font-mono mt-1">
              Protected Portfolio Management Console
            </p>
          </div>
        </div>

        {/* Alerts */}
        <AnimatePresence mode="wait">
          {!supabaseConfigured && (
            <motion.div
              key="unconfigured"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Supabase backend is not configured. Set{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to enable authentication.
              </p>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{error}</p>
            </motion.div>
          )}

          {resetMessage && (
            <motion.div
              key="success"
              role="status"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{resetMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Form Switch */}
        <AnimatePresence mode="wait">
          {!resetMode ? (
            <motion.form
              key="login-form"
              onSubmit={handleLogin}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label htmlFor="admin-email" className="text-xs font-semibold text-foreground">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs text-foreground placeholder:text-muted"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="admin-password" className="text-xs font-semibold text-foreground">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError(null);
                      setResetMessage(null);
                    }}
                    className="text-[11px] text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs text-foreground placeholder:text-muted"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !supabaseConfigured}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Admin CMS</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="reset-form"
              onSubmit={handleResetPassword}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label htmlFor="reset-email" className="text-xs font-semibold text-foreground">
                  Registered Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs text-foreground placeholder:text-muted"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError(null);
                    setResetMessage(null);
                  }}
                  className="text-xs font-semibold text-muted hover:text-foreground inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>

                <button
                  type="submit"
                  disabled={loading || !supabaseConfigured}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>Send Reset Link</span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted">
          <span>Supabase Auth &amp; RLS</span>
          <a href={publicSiteUrl} className="text-primary hover:underline">
            Back to Portfolio
          </a>
        </div>
      </motion.div>
    </div>
  );
}
