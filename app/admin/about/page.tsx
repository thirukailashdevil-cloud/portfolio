import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import {
  getAdminProfile,
  getAdminSiteSettings,
  getAdminEducation,
} from "@/lib/db/admin-queries";
import { AboutManager } from "@/components/admin/AboutManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { resolveAboutContent } from "@/lib/branding";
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

export default async function AdminAboutPage() {
  const { supabase } = await requireAdminOrRedirect();

  const [profileRes, settingsRes, eduRes] = await Promise.all([
    getAdminProfile(supabase),
    getAdminSiteSettings(supabase),
    getAdminEducation(supabase),
  ]);

  const errorMessage =
    profileRes.status === "error"
      ? profileRes.error
      : settingsRes.status === "error"
      ? settingsRes.error
      : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          About Me Management
        </h2>
        <p className="text-xs text-muted">
          Edit portrait, biography, interests, expertise, highlights, core strengths, visibility, and preview the public About Me page live.
        </p>
      </div>

      {errorMessage ? (
        <AdminErrorState
          title="Unable to load About Me data"
          message={errorMessage}
        />
      ) : (
        <AboutManager
          initialProfile={profileRes.data || EMPTY_PROFILE}
          initialAbout={resolveAboutContent(
            settingsRes.data?.about,
            settingsRes.data?.sections?.about
          )}
          educationList={eduRes.data}
        />
      )}
    </div>
  );
}
