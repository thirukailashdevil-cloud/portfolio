import { redirect } from "next/navigation";
import type { User, SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "./server";
import { getSupabaseConfig } from "@/lib/env";

export interface AdminRecord {
  id: string;
  email: string;
  role: string;
}

export type RequireAdminResult =
  | {
      ok: true;
      user: User;
      admin: AdminRecord;
      supabase: SupabaseClient;
    }
  | {
      ok: false;
      error: string;
      status: 401 | 403 | 503;
      unconfigured?: boolean;
    };

/**
 * Centralized server-side administrator verification.
 * Always verifies the JWT with Supabase Auth (getUser) AND verifies membership
 * in public.admin_users. Never trusts client-side state or dev cookies.
 */
export async function requireAdmin(): Promise<RequireAdminResult> {
  const config = getSupabaseConfig();
  if (!config.isConfigured) {
    return {
      ok: false,
      error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
      status: 503,
      unconfigured: true,
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        ok: false,
        error: "Authentication required. Please sign in as an administrator.",
        status: 401,
      };
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from("admin_users")
      .select("id, email, role")
      .eq("id", user.id)
      .maybeSingle();

    if (adminError) {
      console.error("[auth] Failed to verify admin_users membership:", adminError.message);
      return {
        ok: false,
        error: "Failed to verify administrator permissions.",
        status: 403,
      };
    }

    if (!adminRecord) {
      return {
        ok: false,
        error: "Access denied. This account is not an authorized administrator.",
        status: 403,
      };
    }

    return {
      ok: true,
      user,
      admin: adminRecord as AdminRecord,
      supabase,
    };
  } catch (error) {
    console.error("[auth] Unexpected error in requireAdmin:", error instanceof Error ? error.message : "unknown");
    return {
      ok: false,
      error: "Authentication service error.",
      status: 503,
    };
  }
}

/**
 * Helper for protected Admin Server Component pages.
 * Redirects unauthenticated or non-admin users to /admin/login cleanly.
 */
export async function requireAdminOrRedirect(): Promise<{
  user: User;
  admin: AdminRecord;
  supabase: SupabaseClient;
}> {
  const auth = await requireAdmin();
  if (!auth.ok) {
    if (auth.unconfigured) {
      redirect("/admin/login?error=supabase_unconfigured");
    }
    if (auth.status === 403) {
      redirect("/admin/login?error=unauthorized");
    }
    redirect("/admin/login");
  }
  return {
    user: auth.user,
    admin: auth.admin,
    supabase: auth.supabase,
  };
}

/**
 * Writes an audit log record using an already-verified admin Supabase client.
 */
export async function logAdminActivity(
  supabase: SupabaseClient,
  adminId: string,
  action: string,
  entityType: string,
  entityId?: string | null,
  details: Record<string, unknown> = {}
) {
  try {
    const { error } = await supabase.from("admin_activity_logs").insert({
      admin_id: adminId,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details,
    });
    if (error) {
      console.error("[audit] Failed to insert admin_activity_logs:", error.message);
    }
  } catch (error) {
    console.error("[audit] Unexpected audit log error:", error instanceof Error ? error.message : "unknown");
  }
}
