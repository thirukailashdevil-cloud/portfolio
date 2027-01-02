import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminSiteSettings } from "@/lib/db/admin-queries";
import { ThemeManager } from "@/components/admin/ThemeManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { resolveThemeConfig } from "@/lib/theme";

export const dynamic = "force-dynamic";

export default async function AdminThemePage() {
  const { supabase } = await requireAdminOrRedirect();
  const settingsRes = await getAdminSiteSettings(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Theme &amp; Color Panel
        </h2>
        <p className="text-xs text-muted">
          Switch between curated color themes or customize Dark and Light palettes live with automatic WCAG contrast protection so every heading, description, button, and project remains readable.
        </p>
      </div>

      {settingsRes.status === "error" ? (
        <AdminErrorState
          title="Unable to load theme settings"
          message={settingsRes.error || "Database query failed."}
        />
      ) : (
        <ThemeManager initialConfig={resolveThemeConfig(settingsRes.data?.theme)} />
      )}
    </div>
  );
}
