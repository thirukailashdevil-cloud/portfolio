"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import {
  resolveThemeConfig,
  isValidHexColor,
  type ThemePaletteConfig,
} from "@/lib/theme";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/db/types";

const HEX_FIELDS: Array<keyof ThemePaletteConfig> = [
  "primary",
  "accent",
  "secondary",
  "dark_bg",
  "dark_surface",
  "dark_text",
  "dark_muted",
  "light_bg",
  "light_surface",
  "light_text",
  "light_muted",
];

export async function saveThemeSettingsAction(
  input: Partial<ThemePaletteConfig>
): Promise<ActionResult<ThemePaletteConfig>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  for (const field of HEX_FIELDS) {
    if (input[field] !== undefined && !isValidHexColor(input[field])) {
      return {
        success: false,
        error: `Invalid color value for ${field}. Please use a 6-digit hex code like #0066FF.`,
      };
    }
  }

  const clean = resolveThemeConfig(input);

  try {
    const { error } = await auth.supabase
      .from("site_settings")
      .upsert(
        {
          key: "theme",
          value: clean,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE", "theme_settings", "theme", {
      preset_id: clean.preset_id,
      default_theme: clean.default_theme,
      primary: clean.primary,
      accent: clean.accent,
      secondary: clean.secondary,
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/theme");
    revalidatePath("/admin/website-settings");

    return {
      success: true,
      data: clean,
      message: "Theme colors saved and published across the portfolio.",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save theme settings.",
    };
  }
}
