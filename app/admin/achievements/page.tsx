import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminAchievements } from "@/lib/db/admin-queries";
import { AchievementsManager } from "@/components/admin/AchievementsManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminAchievementsPage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminAchievements(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Achievements & Accolades CMS
        </h2>
        <p className="text-xs text-muted">
          Manage martial arts Dan belts, state tournament honors, public or private certificates, and competitive highlights.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load achievements"
          message={res.error || "Database query failed."}
        />
      ) : (
        <AchievementsManager initialAchievements={res.data} />
      )}
    </div>
  );
}
