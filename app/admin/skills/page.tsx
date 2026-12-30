import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminSkills, getAdminSkillCategories } from "@/lib/db/admin-queries";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  const { supabase } = await requireAdminOrRedirect();
  const [skillsRes, categoriesRes] = await Promise.all([
    getAdminSkills(supabase),
    getAdminSkillCategories(supabase),
  ]);

  const errorMessage = skillsRes.error || categoriesRes.error;

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Technical Skills & Categories CMS
        </h2>
        <p className="text-xs text-muted">
          Manage all engineering proficiencies (including disabled skills) across categories.
        </p>
      </div>

      {errorMessage ? (
        <AdminErrorState title="Unable to load skills" message={errorMessage} />
      ) : (
        <SkillsManager initialSkills={skillsRes.data} categories={categoriesRes.data} />
      )}
    </div>
  );
}
