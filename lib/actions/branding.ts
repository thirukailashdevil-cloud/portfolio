"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { sanitizeUrl } from "@/lib/env";
import { sanitizeStoragePath } from "@/lib/storage/upload";
import { resolveBranding, type BrandingConfig } from "@/lib/branding";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/db/types";

export async function saveBrandingLogoAction(input: {
  logo_url: string | null;
  logo_storage_path: string | null;
}): Promise<ActionResult<BrandingConfig>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const cleanUrl = input.logo_url?.trim()
    ? sanitizeUrl(input.logo_url, { allowRelative: true })
    : null;
  if (input.logo_url?.trim() && !cleanUrl) {
    return { success: false, error: "Invalid logo URL." };
  }

  let cleanPath: string | null = null;
  if (cleanUrl && input.logo_storage_path?.trim()) {
    const validated = sanitizeStoragePath(input.logo_storage_path);
    if (!validated || !validated.startsWith("branding/")) {
      return { success: false, error: "Invalid branding storage path." };
    }
    cleanPath = validated;
  }

  try {
    const { data: existingRow, error: readError } = await auth.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "branding")
      .maybeSingle();

    if (readError) return { success: false, error: readError.message };

    const previous = (existingRow?.value as Record<string, any>) || {};
    const previousPath =
      typeof previous.logo_storage_path === "string"
        ? sanitizeStoragePath(previous.logo_storage_path)
        : null;

    const merged = {
      ...previous,
      ...resolveBranding(previous),
      logo_url: cleanUrl,
      logo_storage_path: cleanPath,
    };

    const { error: writeError } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "branding",
          value: merged,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (writeError) return { success: false, error: writeError.message };

    // Remove the old logo object ONLY AFTER the DB update succeeds
    if (
      previousPath &&
      previousPath.startsWith("branding/") &&
      previousPath !== cleanPath
    ) {
      await auth.supabase.storage
        .from("portfolio-public")
        .remove([previousPath])
        .catch(() => {
          // Non-fatal orphan cleanup
        });
    }

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE_LOGO", "site_settings", "branding", {
      hasLogo: Boolean(cleanUrl),
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/website-settings");

    return {
      success: true,
      data: resolveBranding(merged),
      message: cleanUrl
        ? "Website logo updated and synchronized across all pages."
        : "Uploaded logo removed. Default RT monogram restored.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save website logo.",
    };
  }
}
