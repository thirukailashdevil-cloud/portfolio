import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import {
  getAdminProjects,
  getAdminAchievements,
  getAdminProfile,
  getAdminSiteSettings,
} from "@/lib/db/admin-queries";
import {
  GalleryManager,
  type AdminGalleryPreviewItem,
} from "@/components/admin/GalleryManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { resolveGallerySettings } from "@/lib/branding";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const { supabase } = await requireAdminOrRedirect();

  const [projectsRes, achievementsRes, profileRes, settingsRes] = await Promise.all([
    getAdminProjects(supabase),
    getAdminAchievements(supabase),
    getAdminProfile(supabase),
    getAdminSiteSettings(supabase),
  ]);

  const errorMessage =
    settingsRes.status === "error" ? settingsRes.error : null;

  const items: AdminGalleryPreviewItem[] = [];

  for (const project of projectsRes.data) {
    if (project.cover_image_url) {
      items.push({
        id: `p-cov-${project.id}`,
        title: project.title,
        source: "Project",
        imageUrl: project.cover_image_url,
        manageHref: "/admin/projects",
      });
    }
    for (let i = 0; i < (project.gallery_images || []).length; i++) {
      const url = project.gallery_images[i];
      if (url && url !== project.cover_image_url) {
        items.push({
          id: `p-gal-${project.id}-${i}`,
          title: `${project.title} — Frame ${i + 1}`,
          source: "Project",
          imageUrl: url,
          manageHref: "/admin/projects",
        });
      }
    }
  }

  for (const ach of achievementsRes.data) {
    if (
      ach.certificate_url &&
      !ach.certificate_url.startsWith("private:") &&
      !ach.certificate_url.toLowerCase().endsWith(".pdf")
    ) {
      items.push({
        id: `ach-${ach.id}`,
        title: ach.title,
        source: "Achievement",
        imageUrl: ach.certificate_url,
        manageHref: "/admin/achievements",
      });
    }
  }

  if (profileRes.data?.avatar_url) {
    items.push({
      id: "prof-avatar",
      title: `${profileRes.data.full_name} (Hero Portrait)`,
      source: "Profile",
      imageUrl: profileRes.data.avatar_url,
      manageHref: "/admin/home",
    });
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Gallery &amp; Collections CMS
        </h2>
        <p className="text-xs text-muted">
          Configure the homepage Gallery banner and browse every image published inside /gallery.
        </p>
      </div>

      {errorMessage ? (
        <AdminErrorState title="Unable to load Gallery settings" message={errorMessage} />
      ) : (
        <GalleryManager
          initialSettings={resolveGallerySettings(
            settingsRes.data?.gallery,
            settingsRes.data?.sections?.gallery
          )}
          items={items}
        />
      )}
    </div>
  );
}
