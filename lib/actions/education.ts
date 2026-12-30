"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid, sanitizeUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Education, ActionResult } from "@/lib/db/types";

export async function upsertEducationAction(
  eduData: Partial<Education>
): Promise<ActionResult<Education>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const institution = (eduData.institution || "").trim();
  const degree = (eduData.degree || "").trim();
  const startYear = (eduData.start_year || "").trim();
  const graduationYear = (eduData.graduation_year || "").trim();

  if (institution.length < 2 || institution.length > 200) {
    return { success: false, error: "Institution name must be 2 to 200 characters." };
  }
  if (degree.length < 2 || degree.length > 200) {
    return { success: false, error: "Degree must be 2 to 200 characters." };
  }
  if (!startYear || !graduationYear) {
    return { success: false, error: "Start year and graduation year are required." };
  }

  const payload = {
    institution,
    degree,
    department: eduData.department?.trim() || null,
    start_year: startYear,
    graduation_year: graduationYear,
    current_status: eduData.current_status?.trim() || "In Progress",
    description: eduData.description?.trim() || null,
    institution_logo_url: sanitizeUrl(eduData.institution_logo_url, { allowRelative: true }),
    display_order: Number.isFinite(eduData.display_order) ? Number(eduData.display_order) : 0,
    is_visible: eduData.is_visible ?? true,
    updated_at: new Date().toISOString(),
  };

  try {
    const isNew = !eduData.id;
    if (!isNew && !isValidUuid(eduData.id)) {
      return { success: false, error: "Invalid education ID." };
    }

    const result = isNew
      ? await auth.supabase.from("education").insert(payload).select().single()
      : await auth.supabase
          .from("education")
          .update(payload)
          .eq("id", eduData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "education",
      result.data.id,
      { institution, degree }
    );

    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/admin/education");
    revalidatePath("/admin/dashboard");
    return { success: true, data: result.data as Education };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save education record.",
    };
  }
}

export async function deleteEducationAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid education ID." };

  try {
    const { error } = await auth.supabase.from("education").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "education", id);

    revalidatePath("/about");
    revalidatePath("/resume");
    revalidatePath("/admin/education");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete education record.",
    };
  }
}
