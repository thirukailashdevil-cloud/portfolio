import React from "react";
import { redirect } from "next/navigation";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";
import { requireAdmin } from "@/lib/supabase/admin";
import { getPublicSiteUrl, isSupabaseConfigured, sanitizeRedirectPath } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reset?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  // Only redirect away if the user is verified as an actual admin (prevents redirect loops for non-admin users)
  if (configured) {
    const auth = await requireAdmin();
    if (auth.ok) {
      redirect(sanitizeRedirectPath(params.next, "/admin/dashboard"));
    }
  }

  return (
    <AdminLoginClient
      nextPath={params.next}
      initialError={params.error}
      resetSuccess={params.reset === "success"}
      supabaseConfigured={configured}
      publicSiteUrl={getPublicSiteUrl()}
    />
  );
}
