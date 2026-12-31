"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { sanitizeUrl } from "@/lib/env";
import {
  resolveAboutContent,
  type AboutContentConfig,
  type AboutPillar,
} from "@/lib/branding";
import { revalidatePath } from "next/cache";
import type { Profile, ActionResult } from "@/lib/db/types";

const VALID_AVAILABILITY = ["available", "busy", "open"] as const;
const VALID_PILLAR_ICONS = new Set(["code", "flame", "target", "shield", "sparkles", "layers"]);

export async function saveAboutPageAction(input: {
  profile: Partial<Profile>;
  about: Partial<AboutContentConfig>;
}): Promise<ActionResult<{ profile: Profile; about: AboutContentConfig }>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const p = input.profile || {};
  const fullName = (p.full_name || "").trim();
  const title = (p.title || "").trim();
  const shortIntro = (p.short_intro || "").trim();
  const bio = (p.bio || "").trim();
  const location = (p.location || "").trim();
  const email = (p.email || "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return { success: false, error: "Display name must be between 2 and 120 characters." };
  }
  if (!title || !shortIntro || !bio || !location) {
    return {
      success: false,
      error: "Headline, short introduction, full biography, and location are required.",
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Please enter a valid contact email address." };
  }

  const avatarUrl = p.avatar_url?.trim()
    ? sanitizeUrl(p.avatar_url, { allowRelative: true })
    : null;
  if (p.avatar_url?.trim() && !avatarUrl) {
    return { success: false, error: "Invalid profile image URL." };
  }

  const availabilityStatus = VALID_AVAILABILITY.includes(p.availability_status as any)
    ? p.availability_status!
    : "available";

  const a = input.about || {};
  const headline = (a.headline || "").trim();
  const subtitle = (a.subtitle || "").trim();
  const narrativeHeading = (a.narrative_heading || "").trim();

  if (!headline || !narrativeHeading) {
    return {
      success: false,
      error: "About Me headline and narrative heading cannot be empty.",
    };
  }

  const cleanAbout: AboutContentConfig = {
    headline,
    subtitle: subtitle || "Discipline meets engineering.",
    narrative_heading: narrativeHeading,
    secondary_paragraphs: Array.isArray(a.secondary_paragraphs)
      ? a.secondary_paragraphs.map((s) => String(s || "").trim()).filter(Boolean)
      : [],
    highlights: Array.isArray(a.highlights)
      ? a.highlights
          .map((h, idx) => ({
            id: typeof h?.id === "string" && h.id.trim() ? h.id.trim() : `h-${idx + 1}`,
            label: String(h?.label || "").trim(),
            detail: String(h?.detail || "").trim(),
          }))
          .filter((h) => h.label.length > 0)
      : [],
    interests: Array.isArray(a.interests)
      ? a.interests.map((s) => String(s || "").trim()).filter(Boolean)
      : [],
    expertise_tags: Array.isArray(a.expertise_tags)
      ? a.expertise_tags.map((s) => String(s || "").trim()).filter(Boolean)
      : [],
    pillars: Array.isArray(a.pillars)
      ? a.pillars
          .map((item, idx) => ({
            id:
              typeof item?.id === "string" && item.id.trim()
                ? item.id.trim()
                : `p-${idx + 1}`,
            title: String(item?.title || "").trim(),
            description: String(item?.description || "").trim(),
            icon: (VALID_PILLAR_ICONS.has(String(item?.icon))
              ? item.icon
              : "code") as AboutPillar["icon"],
            order:
              typeof item?.order === "number" && Number.isFinite(item.order)
                ? item.order
                : idx + 1,
          }))
          .filter((item) => item.title.length > 0)
          .sort((x, y) => x.order - y.order)
      : [],
    location_note: String(a.location_note || "").trim(),
    cta_title: String(a.cta_title || "").trim() || "Interested in working together?",
    cta_subtitle:
      String(a.cta_subtitle || "").trim() ||
      "Let's discuss how I can contribute to your project or team.",
    is_visible: typeof a.is_visible === "boolean" ? a.is_visible : true,
    display_order:
      typeof a.display_order === "number" && Number.isFinite(a.display_order)
        ? Math.max(0, Math.round(a.display_order))
        : 2,
  };

  try {
    // 1. Update profiles table (preserving existing record ID)
    const { data: existingProfile, error: lookupError } = await auth.supabase
      .from("profiles")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (lookupError) return { success: false, error: lookupError.message };

    const profilePayload = {
      full_name: fullName,
      title,
      short_intro: shortIntro,
      bio,
      location,
      email,
      brand_statement: (p.brand_statement || "").trim() || "Discipline Beyond Code",
      avatar_url: avatarUrl,
      hero_badge: (p.hero_badge || "").trim() || "Available for Opportunities",
      availability_status: availabilityStatus,
      updated_at: new Date().toISOString(),
    };

    const profileResult = existingProfile?.id
      ? await auth.supabase
          .from("profiles")
          .update(profilePayload)
          .eq("id", existingProfile.id)
          .select()
          .single()
      : await auth.supabase.from("profiles").insert(profilePayload).select().single();

    if (profileResult.error) return { success: false, error: profileResult.error.message };

    // 2. Upsert site_settings.about
    const { error: aboutError } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "about",
          value: cleanAbout,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (aboutError) return { success: false, error: aboutError.message };

    // 3. Keep site_settings.sections.about synced with visibility & order
    const { data: sectionsRow } = await auth.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "sections")
      .maybeSingle();

    const existingSections = (sectionsRow?.value as Record<string, any>) || {};
    const mergedSections = {
      ...existingSections,
      about: {
        ...(existingSections.about || {}),
        enabled: cleanAbout.is_visible,
        order: cleanAbout.display_order,
        title: cleanAbout.headline,
        subtitle: cleanAbout.subtitle,
      },
    };

    const { error: sectionsError } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "sections",
          value: mergedSections,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (sectionsError) return { success: false, error: sectionsError.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "about_page", profileResult.data.id, {
      is_visible: cleanAbout.is_visible,
      display_order: cleanAbout.display_order,
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/contact");
    revalidatePath("/admin/about");
    revalidatePath("/admin/profile");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/website-settings");

    return {
      success: true,
      data: {
        profile: profileResult.data as Profile,
        about: resolveAboutContent(cleanAbout),
      },
      message: "About Me page saved and synchronized with Supabase.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save About Me content.",
    };
  }
}
