"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { sanitizeUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Profile, ActionResult } from "@/lib/db/types";

const VALID_AVAILABILITY = ["available", "busy", "open"] as const;

export async function updateProfileAction(
  profileData: Partial<Profile>
): Promise<ActionResult<Profile>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const fullName = (profileData.full_name || "").trim();
  const title = (profileData.title || "").trim();
  const bio = (profileData.bio || "").trim();
  const shortIntro = (profileData.short_intro || "").trim();
  const location = (profileData.location || "").trim();
  const email = (profileData.email || "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return { success: false, error: "Full name must be 2 to 120 characters." };
  }
  if (!title || !bio || !shortIntro || !location) {
    return { success: false, error: "Title, intro, bio, and location are required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Please provide a valid email address." };
  }

  const avatarUrl = profileData.avatar_url?.trim()
    ? sanitizeUrl(profileData.avatar_url, { allowRelative: true })
    : null;
  if (profileData.avatar_url?.trim() && !avatarUrl) {
    return { success: false, error: "Invalid avatar image URL." };
  }

  const availabilityStatus = VALID_AVAILABILITY.includes(profileData.availability_status as any)
    ? profileData.availability_status!
    : "available";

  const payload = {
    full_name: fullName,
    title,
    bio,
    short_intro: shortIntro,
    location,
    email,
    brand_statement: profileData.brand_statement?.trim() || "Discipline Beyond Code",
    avatar_url: avatarUrl,
    hero_badge: profileData.hero_badge?.trim() || "Available for Opportunities",
    availability_status: availabilityStatus,
    updated_at: new Date().toISOString(),
  };

  try {
    const { data: existing, error: lookupError } = await auth.supabase
      .from("profiles")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (lookupError) return { success: false, error: lookupError.message };

    const result = existing?.id
      ? await auth.supabase
          .from("profiles")
          .update(payload)
          .eq("id", existing.id)
          .select()
          .single()
      : await auth.supabase.from("profiles").insert(payload).select().single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "profile", result.data.id, {
      name: fullName,
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/contact");
    revalidatePath("/admin/profile");
    revalidatePath("/admin/dashboard");

    return { success: true, data: result.data as Profile };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update profile.",
    };
  }
}
