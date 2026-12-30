import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminResumes } from "@/lib/db/admin-queries";
import { ResumeManager } from "@/components/admin/ResumeManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminResumePage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminResumes(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Resume Versioning & Publishing
        </h2>
        <p className="text-xs text-muted">
          Upload PDF resumes directly to Supabase Storage via signed URLs, maintain version archives, and select the active public resume.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load resumes"
          message={res.error || "Database query failed."}
        />
      ) : (
        <ResumeManager initialResumes={res.data} />
      )}
    </div>
  );
}
