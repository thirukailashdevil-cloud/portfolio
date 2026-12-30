"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import {
  getAdminSiteUrl,
  getPublicSiteUrl,
  isSeparateAdminHostConfigured,
} from "@/lib/env";
import { headers } from "next/headers";

function getSafeOriginFromHeaders(headerList: Headers): string {
  // Always dispatch recovery links to the dedicated admin hostname when configured
  if (isSeparateAdminHostConfigured()) {
    return getAdminSiteUrl();
  }

  const publicSiteUrl = getPublicSiteUrl();
  const adminSiteUrl = getAdminSiteUrl();
  const allowedHosts = new Set<string>();
  for (const candidate of [publicSiteUrl, adminSiteUrl]) {
    try {
      allowedHosts.add(new URL(candidate).host.toLowerCase());
    } catch {
      // Ignore invalid URL
    }
  }
  const forwardedHost = headerList.get("x-forwarded-host")?.split(",")[0].trim().toLowerCase();
  const host = headerList.get("host")?.split(",")[0].trim().toLowerCase();
  if (forwardedHost && /^[a-z0-9.-]+(:\d+)?$/.test(forwardedHost)) allowedHosts.add(forwardedHost);
  if (host && /^[a-z0-9.-]+(:\d+)?$/.test(host)) allowedHosts.add(host);

  const origin = headerList.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        allowedHosts.has(parsed.host.toLowerCase())
      ) {
        return parsed.origin;
      }
    } catch {
      // Fall through
    }
  }

  const forwardedProto = headerList.get("x-forwarded-proto")?.split(",")[0].trim();
  if (forwardedHost && /^[a-z0-9.-]+(:\d+)?$/.test(forwardedHost) && (forwardedProto === "http" || forwardedProto === "https")) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return adminSiteUrl;
}

export async function loginAdminAction(formData: FormData) {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Email and password are required." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY before signing in.",
    };
  }

  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }

    const { data: adminRecord, error: adminCheckError } = await supabase
      .from("admin_users")
      .select("id, role")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (adminCheckError) {
      await supabase.auth.signOut();
      console.error("[auth] admin_users lookup failed:", adminCheckError.message);
      return {
        success: false,
        error: "Unable to verify administrator privileges. Please check database permissions.",
      };
    }

    if (!adminRecord) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Access denied. This account is not an authorized administrator.",
      };
    }

    await logAdminActivity(supabase, authData.user.id, "LOGIN", "admin_users", authData.user.id, {
      email: authData.user.email,
    });

    return { success: true };
  } catch (error) {
    console.error("[auth] Login unexpected error:", error instanceof Error ? error.message : "unknown");
    return {
      success: false,
      error: "An unexpected error occurred during sign in. Please try again.",
    };
  }
}

export async function logoutAdminAction() {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const auth = await requireAdmin();
    if (auth.ok) {
      await logAdminActivity(auth.supabase, auth.user.id, "LOGOUT", "admin_users", auth.user.id);
    }
    const supabase = await createClient();
    await supabase.auth.signOut();
    return { success: true };
  } catch (error) {
    console.error("[auth] Logout error:", error instanceof Error ? error.message : "unknown");
    return { success: false, error: "Failed to complete sign out." };
  }
}

export async function requestPasswordResetAction(formData: FormData) {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase is not configured. Password recovery is unavailable.",
    };
  }

  try {
    const headerList = await headers();
    const origin = getSafeOriginFromHeaders(headerList);
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/api/auth/callback?type=recovery&next=/admin/reset-password`,
    });

    if (error) {
      console.error("[auth] Reset request error:", error.message);
      return {
        success: false,
        error: "Unable to dispatch password reset email. Verify SMTP and redirect URL settings in Supabase.",
      };
    }

    return {
      success: true,
      message:
        "If an administrator account matches that email, a password reset link has been sent.",
    };
  } catch (error) {
    console.error("[auth] Reset unexpected error:", error instanceof Error ? error.message : "unknown");
    return {
      success: false,
      error: "Failed to request password reset.",
    };
  }
}

export async function updateAdminPasswordAction(formData: FormData) {
  const password = (formData.get("password") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  if (password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters long." };
  }
  if (password !== confirmPassword) {
    return { success: false, error: "Passwords do not match." };
  }

  const auth = await requireAdmin();
  if (!auth.ok) {
    return {
      success: false,
      error:
        auth.status === 401
          ? "Your recovery session has expired. Please request a new reset link."
          : auth.error,
    };
  }

  try {
    const { error } = await auth.supabase.auth.updateUser({ password });
    if (error) {
      return { success: false, error: error.message };
    }

    await logAdminActivity(auth.supabase, auth.user.id, "PASSWORD_RESET", "admin_users", auth.user.id);
    return {
      success: true,
      message: "Password updated successfully. You can now proceed to the dashboard.",
    };
  } catch (error) {
    console.error("[auth] Password update error:", error instanceof Error ? error.message : "unknown");
    return { success: false, error: "Failed to update password." };
  }
}
