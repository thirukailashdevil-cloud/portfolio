import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminProjects } from "@/lib/db/admin-queries";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { getPublicSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdminOrRedirect();
  const projectsRes = await getAdminProjects(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Projects Management System
        </h2>
        <p className="text-xs text-muted">
          Add, edit, duplicate, publish, unpublish, and rearrange all professional and personal software projects.
        </p>
      </div>

      {projectsRes.status === "error" ? (
        <AdminErrorState
          title="Unable to load projects"
          message={projectsRes.error || "Database query failed."}
        />
      ) : (
        <ProjectsManager
          initialProjects={projectsRes.data}
          publicSiteUrl={getPublicSiteUrl()}
        />
      )}
    </div>
  );
}
