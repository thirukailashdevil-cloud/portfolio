"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/db/types";

const ALLOWED_SETTING_KEYS = ["branding", "theme", "hero", "sections", "seo"] as const;

export async function updateSiteSettingsAction(
  key: string,
  value: Record<string, any>
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  if (!(ALLOWED_SETTING_KEYS as readonly string[]).includes(key)) {
    return { success: false, error: `Unknown settings section: ${key}` };
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { success: false, error: "Invalid settings payload." };
  }

  try {
    const { error } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key,
          value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "site_settings", key, { key });

    revalidatePath("/", "layout");
    revalidatePath("/admin/website-settings");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save settings.",
    };
  }
}
