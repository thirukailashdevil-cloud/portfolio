import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminEducation } from "@/lib/db/admin-queries";
import { EducationManager } from "@/components/admin/EducationManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminEducation(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Education & Academic Qualifications
        </h2>
        <p className="text-xs text-muted">
          Manage degree details, undergraduate status, institutions, and computer science coursework.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load education records"
          message={res.error || "Database query failed."}
        />
      ) : (
        <EducationManager initialEducation={res.data} />
      )}
    </div>
  );
}
