"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid, sanitizeUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Achievement, ActionResult } from "@/lib/db/types";

function sanitizeCertificateRef(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("private:")) {
    const path = trimmed.slice("private:".length);
    if (path.includes("..") || path.startsWith("/") || !/^certificates\/[a-zA-Z0-9._\-/]+$/.test(path)) {
      return null;
    }
    return trimmed;
  }
  return sanitizeUrl(trimmed, { allowRelative: true });
}

export async function upsertAchievementAction(
  achData: Partial<Achievement>
): Promise<ActionResult<Achievement>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const title = (achData.title || "").trim();
  const category = (achData.category || "Martial Arts").trim();
  const description = (achData.description || "").trim();
  const date = (achData.date || "").trim();
  const organization = (achData.organization || "").trim();

  if (title.length < 2 || title.length > 180) {
    return { success: false, error: "Title must be 2 to 180 characters." };
  }
  if (!description || description.length < 5) {
    return { success: false, error: "Description must be at least 5 characters." };
  }
  if (!date || !organization) {
    return { success: false, error: "Date and organization are required." };
  }

  const certUrl = sanitizeCertificateRef(achData.certificate_url);
  if (achData.certificate_url?.trim() && !certUrl) {
    return { success: false, error: "Invalid certificate URL or storage reference." };
  }

  const payload = {
    title,
    category,
    description,
    date,
    organization,
    certificate_url: certUrl,
    photos: (achData.photos || [])
      .map((p) => sanitizeUrl(p, { allowRelative: true }))
      .filter((p): p is string => Boolean(p)),
    is_featured: Boolean(achData.is_featured),
    display_order: Number.isFinite(achData.display_order) ? Number(achData.display_order) : 0,
    is_visible: achData.is_visible ?? true,
    updated_at: new Date().toISOString(),
  };

  try {
    const isNew = !achData.id;
    if (!isNew && !isValidUuid(achData.id)) {
      return { success: false, error: "Invalid achievement ID." };
    }

    const result = isNew
      ? await auth.supabase.from("achievements").insert(payload).select().single()
      : await auth.supabase
          .from("achievements")
          .update(payload)
          .eq("id", achData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "achievement",
      result.data.id,
      { title }
    );

    revalidatePath("/");
    revalidatePath("/achievements");
    revalidatePath("/admin/achievements");
    revalidatePath("/admin/dashboard");
    return { success: true, data: result.data as Achievement };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save achievement.",
    };
  }
}

export async function deleteAchievementAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid achievement ID." };

  try {
    const { error } = await auth.supabase.from("achievements").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "achievement", id);

    revalidatePath("/");
    revalidatePath("/achievements");
    revalidatePath("/admin/achievements");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete achievement.",
    };
  }
}
