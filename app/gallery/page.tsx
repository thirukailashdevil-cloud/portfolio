import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { GalleryCollections, type GalleryItem } from "@/components/public/GalleryCollections";
import { getProjects, getAchievements, getProfile } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [projects, achievements, profile] = await Promise.all([
    getProjects(),
    getAchievements(),
    getProfile(),
  ]);

  const items: GalleryItem[] = [];

  for (const project of projects) {
    if (project.cover_image_url) {
      items.push({
        id: `proj-cover-${project.id}`,
        title: project.title,
        subtitle: project.short_description,
        category: "Projects & Work",
        imageUrl: project.cover_image_url,
        href: `/projects/${project.slug}`,
      });
    }
    for (let i = 0; i < (project.gallery_images || []).length; i++) {
      const url = project.gallery_images[i];
      if (url && url !== project.cover_image_url) {
        items.push({
          id: `proj-gal-${project.id}-${i}`,
          title: `${project.title} — Frame ${i + 1}`,
          subtitle: project.category,
          category: "Projects & Work",
          imageUrl: url,
          href: `/projects/${project.slug}`,
        });
      }
    }
  }

  for (const ach of achievements) {
    if (
      ach.certificate_url &&
      !ach.certificate_url.startsWith("private:") &&
      !ach.certificate_url.toLowerCase().endsWith(".pdf")
    ) {
      items.push({
        id: `ach-${ach.id}`,
        title: ach.title,
        subtitle: `${ach.organization} • ${ach.date}`,
        category: "Achievements",
        imageUrl: ach.certificate_url,
      });
    }
  }

  if (profile.avatar_url) {
    items.push({
      id: `profile-avatar`,
      title: profile.full_name,
      subtitle: profile.title,
      category: "Personal",
      imageUrl: profile.avatar_url,
    });
  }

  return (
    <PublicLayout hideChrome={true}>
      <GalleryCollections items={items} />
    </PublicLayout>
  );
}
