import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminSiteSettings } from "@/lib/db/admin-queries";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminWebsiteSettingsPage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminSiteSettings(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Central Website Settings & Branding
        </h2>
        <p className="text-xs text-muted">
          Configure branding, hero copy, CTAs, homepage sections, and search engine metadata.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load website settings"
          message={res.error || "Database query failed."}
        />
      ) : (
        <SettingsManager initialSettings={res.data} />
      )}
    </div>
  );
}
