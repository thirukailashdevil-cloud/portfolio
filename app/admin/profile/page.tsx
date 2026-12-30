import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminProfile } from "@/lib/db/admin-queries";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import type { Profile } from "@/lib/db/types";

export const dynamic = "force-dynamic";

const EMPTY_PROFILE: Profile = {
  id: "",
  full_name: "",
  title: "",
  bio: "",
  short_intro: "",
  location: "",
  email: "",
  brand_statement: "Discipline Beyond Code",
  avatar_url: null,
  hero_badge: "Available for Opportunities",
  availability_status: "available",
  created_at: "",
  updated_at: "",
};

export default async function AdminProfilePage() {
  const { supabase } = await requireAdminOrRedirect();
  const profileRes = await getAdminProfile(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Profile & Personal Identity
        </h2>
        <p className="text-xs text-muted">
          Manage name, professional titles, biography, brand statement, and photograph displayed on the public portfolio.
        </p>
      </div>

      {profileRes.status === "error" ? (
        <AdminErrorState
          title="Unable to load profile"
          message={profileRes.error || "Database query failed."}
        />
      ) : (
        <ProfileEditor initialProfile={profileRes.data || EMPTY_PROFILE} />
      )}
    </div>
  );
}
