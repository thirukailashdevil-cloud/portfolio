"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid, sanitizeUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Experience, ActionResult } from "@/lib/db/types";

const VALID_TYPES = ["Internship", "Leadership", "Full-time", "Contract"] as const;

export async function upsertExperienceAction(
  expData: Partial<Experience>
): Promise<ActionResult<Experience>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const position = (expData.position || "").trim();
  const organization = (expData.organization || "").trim();
  const startDate = (expData.start_date || "").trim();
  const description = (expData.description || "").trim();

  if (position.length < 2 || position.length > 150) {
    return { success: false, error: "Position title must be 2 to 150 characters." };
  }
  if (organization.length < 2 || organization.length > 150) {
    return { success: false, error: "Organization name must be 2 to 150 characters." };
  }
  if (!startDate) {
    return { success: false, error: "Start date is required." };
  }
  if (description.length < 10 || description.length > 3000) {
    return { success: false, error: "Description must be 10 to 3,000 characters." };
  }

  const employmentType = VALID_TYPES.includes(expData.employment_type as any)
    ? expData.employment_type!
    : "Internship";

  const payload = {
    position,
    organization,
    org_logo_url: sanitizeUrl(expData.org_logo_url, { allowRelative: true }),
    employment_type: employmentType,
    start_date: startDate,
    end_date: expData.is_current ? null : expData.end_date?.trim() || null,
    is_current: Boolean(expData.is_current),
    description,
    responsibilities: (expData.responsibilities || []).map((r) => r.trim()).filter(Boolean).slice(0, 20),
    display_order: Number.isFinite(expData.display_order) ? Number(expData.display_order) : 0,
    is_visible: expData.is_visible ?? true,
    updated_at: new Date().toISOString(),
  };

  try {
    const isNew = !expData.id;
    if (!isNew && !isValidUuid(expData.id)) {
      return { success: false, error: "Invalid experience ID." };
    }

    const result = isNew
      ? await auth.supabase.from("experiences").insert(payload).select().single()
      : await auth.supabase
          .from("experiences")
          .update(payload)
          .eq("id", expData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "experience",
      result.data.id,
      { position, organization }
    );

    revalidatePath("/");
    revalidatePath("/experience");
    revalidatePath("/resume");
    revalidatePath("/admin/experience");
    revalidatePath("/admin/dashboard");
    return { success: true, data: result.data as Experience };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save experience.",
    };
  }
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid experience ID." };

  try {
    const { error } = await auth.supabase.from("experiences").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "experience", id);

    revalidatePath("/");
    revalidatePath("/experience");
    revalidatePath("/resume");
    revalidatePath("/admin/experience");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete experience.",
    };
  }
}
