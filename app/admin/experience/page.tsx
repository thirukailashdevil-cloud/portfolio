import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminExperiences } from "@/lib/db/admin-queries";
import { ExperienceManager } from "@/components/admin/ExperienceManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminExperiences(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Experience & Timeline CMS
        </h2>
        <p className="text-xs text-muted">
          Manage professional internships, collegiate leadership, positions, and core responsibilities.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load experience records"
          message={res.error || "Database query failed."}
        />
      ) : (
        <ExperienceManager initialExperiences={res.data} />
      )}
    </div>
  );
}
