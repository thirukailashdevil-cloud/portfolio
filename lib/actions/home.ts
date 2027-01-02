"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { sanitizeUrl } from "@/lib/env";
import { resolveGallerySettings, type GallerySettingsConfig } from "@/lib/branding";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/db/types";

export interface HomePagePayload {
  greeting: string;
  title: string;
  highlighted_phrase: string;
  subtitle: string;
  eyebrow: string;
  hero_badge: string;
  avatar_url: string | null;
  location: string;
  email: string;
  expertise_label: string;
  hero_tags: string[];
  connect_label: string;
  doing_label: string;
  cta_projects_label: string;
  cta_resume_label: string;
  cta_contact_label: string;
  is_visible: boolean;
  display_order: number;
}

export async function saveHomePageAction(
  input: HomePagePayload
): Promise<ActionResult<HomePagePayload>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const title = (input.title || "").trim();
  const greeting = (input.greeting || "").trim() || "Hi! I'm";
  const roleLine = (input.highlighted_phrase || "").trim();
  const subtitle = (input.subtitle || "").trim();
  const location = (input.location || "").trim();
  const email = (input.email || "").trim();

  if (title.length < 2 || title.length > 100) {
    return { success: false, error: "Hero display title must be 2 to 100 characters." };
  }
  if (!roleLine) {
    return { success: false, error: "Hero role subtitle is required." };
  }
  if (!subtitle) {
    return { success: false, error: "Hero introduction text is required." };
  }
  if (!location) {
    return { success: false, error: "Location is required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Please provide a valid contact email." };
  }

  const avatarUrl = input.avatar_url?.trim()
    ? sanitizeUrl(input.avatar_url, { allowRelative: true })
    : null;
  if (input.avatar_url?.trim() && !avatarUrl) {
    return { success: false, error: "Invalid hero portrait image URL." };
  }

  const heroTags = Array.isArray(input.hero_tags)
    ? input.hero_tags
        .map((t) => String(t || "").trim())
        .filter((t) => t.length > 0 && t.length <= 48)
        .slice(0, 10)
    : [];

  const isVisible = typeof input.is_visible === "boolean" ? input.is_visible : true;
  const displayOrder =
    typeof input.display_order === "number" && Number.isFinite(input.display_order)
      ? Math.max(0, Math.round(input.display_order))
      : 1;

  const cleanHeroSetting = {
    greeting,
    title,
    highlighted_phrase: roleLine,
    subtitle,
    eyebrow: (input.eyebrow || "").trim() || "DISCIPLINE BEYOND CODE",
    expertise_label: (input.expertise_label || "").trim() || "Full-Stack, Problem Solving",
    hero_tags: heroTags,
    connect_label: (input.connect_label || "").trim() || "Connect with me",
    doing_label: (input.doing_label || "").trim() || "See what I'm doing",
    cta_projects_label: (input.cta_projects_label || "").trim() || "View Projects",
    cta_resume_label: (input.cta_resume_label || "").trim() || "Download Resume",
    cta_contact_label: (input.cta_contact_label || "").trim() || "Get in Touch",
  };

  try {
    // 1. Update hero fields on profiles (preserving bio, short_intro, full_name, etc.)
    const { data: existingProfile, error: lookupError } = await auth.supabase
      .from("profiles")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (lookupError) return { success: false, error: lookupError.message };

    if (existingProfile?.id) {
      const { error: profErr } = await auth.supabase
        .from("profiles")
        .update({
          avatar_url: avatarUrl,
          hero_badge: (input.hero_badge || "").trim() || "Available for Opportunities",
          location,
          email,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingProfile.id);

      if (profErr) return { success: false, error: profErr.message };
    }

    // 2. Save site_settings.hero
    const { error: heroErr } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "hero",
          value: cleanHeroSetting,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (heroErr) return { success: false, error: heroErr.message };

    // 3. Sync site_settings.sections.hero visibility & order
    const { data: sectionsRow } = await auth.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "sections")
      .maybeSingle();

    const existingSections = (sectionsRow?.value as Record<string, any>) || {};
    const mergedSections = {
      ...existingSections,
      hero: {
        ...(existingSections.hero || {}),
        enabled: isVisible,
        order: displayOrder,
        title: "Hero",
      },
    };

    const { error: secErr } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "sections",
          value: mergedSections,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (secErr) return { success: false, error: secErr.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "home_hero", "hero", {
      is_visible: isVisible,
      display_order: displayOrder,
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/admin/home");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/profile");
    revalidatePath("/admin/website-settings");

    return {
      success: true,
      data: {
        ...cleanHeroSetting,
        hero_badge: (input.hero_badge || "").trim() || "Available for Opportunities",
        avatar_url: avatarUrl,
        location,
        email,
        is_visible: isVisible,
        display_order: displayOrder,
      },
      message: "Home page settings saved and published.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save Home settings.",
    };
  }
}

export async function saveGallerySettingsAction(
  input: Partial<GallerySettingsConfig>
): Promise<ActionResult<GallerySettingsConfig>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const coverUrl = input.cover_image_url?.trim()
    ? sanitizeUrl(input.cover_image_url, { allowRelative: true })
    : null;
  if (input.cover_image_url?.trim() && !coverUrl) {
    return { success: false, error: "Invalid banner cover image URL." };
  }

  const clean = resolveGallerySettings({
    ...input,
    cover_image_url: coverUrl,
  });

  try {
    const { error } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "gallery",
          value: clean,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) return { success: false, error: error.message };

    const { data: sectionsRow } = await auth.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "sections")
      .maybeSingle();

    const existingSections = (sectionsRow?.value as Record<string, any>) || {};
    await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "sections",
          value: {
            ...existingSections,
            gallery: {
              ...(existingSections.gallery || {}),
              enabled: clean.is_visible,
              order: clean.display_order,
              title: `${clean.heading_prefix} ${clean.heading_accent}`.trim(),
            },
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "gallery_settings", "gallery", {
      is_visible: clean.is_visible,
    });

    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    revalidatePath("/admin/website-settings");

    return {
      success: true,
      data: clean,
      message: "Gallery banner settings saved to Supabase.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save Gallery settings.",
    };
  }
}
