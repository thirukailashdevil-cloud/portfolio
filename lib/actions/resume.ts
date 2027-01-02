"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid, sanitizeUrl } from "@/lib/env";
import { extractPublicStoragePath } from "@/lib/storage/upload";
import { revalidatePath } from "next/cache";
import type { Resume, ActionResult } from "@/lib/db/types";

export async function upsertResumeAction(
  resumeData: Partial<Resume>
): Promise<ActionResult<Resume>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const title = (resumeData.title || "").trim();
  const fileUrl = sanitizeUrl(resumeData.file_url, { allowRelative: true });
  const version = (resumeData.version || "1.0").trim();

  if (title.length < 2 || title.length > 180) {
    return { success: false, error: "Resume title must be 2 to 180 characters." };
  }
  if (!fileUrl) {
    return { success: false, error: "A valid resume PDF URL is required." };
  }

  try {
    const isNew = !resumeData.id;
    if (!isNew && !isValidUuid(resumeData.id)) {
      return { success: false, error: "Invalid resume ID." };
    }

    if (resumeData.is_active) {
      const { error: deactivateError } = await auth.supabase
        .from("resumes")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .neq("id", resumeData.id || "00000000-0000-0000-0000-000000000000");

      if (deactivateError) {
        return { success: false, error: deactivateError.message };
      }
    }

    const payload = {
      title,
      file_url: fileUrl,
      file_size: resumeData.file_size?.trim() || null,
      version,
      is_active: resumeData.is_active ?? true,
      is_visible: resumeData.is_visible ?? true,
      updated_at: new Date().toISOString(),
    };

    const result = isNew
      ? await auth.supabase.from("resumes").insert(payload).select().single()
      : await auth.supabase
          .from("resumes")
          .update(payload)
          .eq("id", resumeData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "resume",
      result.data.id,
      { title, version, is_active: payload.is_active }
    );

    revalidatePath("/resume");
    revalidatePath("/");
    revalidatePath("/admin/resume");
    return { success: true, data: result.data as Resume };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save resume record.",
    };
  }
}

export async function setActiveResumeAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid resume ID." };

  try {
    const { error: deactivateError } = await auth.supabase
      .from("resumes")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .neq("id", id);

    if (deactivateError) return { success: false, error: deactivateError.message };

    const { error: activateError } = await auth.supabase
      .from("resumes")
      .update({ is_active: true, is_visible: true, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (activateError) return { success: false, error: activateError.message };

    await logAdminActivity(auth.supabase, auth.user.id, "SET_ACTIVE", "resume", id);

    revalidatePath("/resume");
    revalidatePath("/");
    revalidatePath("/admin/resume");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to activate resume.",
    };
  }
}

export async function deleteResumeAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid resume ID." };

  try {
    const { data: existing } = await auth.supabase
      .from("resumes")
      .select("file_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await auth.supabase.from("resumes").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    const storagePath = extractPublicStoragePath(existing?.file_url);
    if (storagePath && storagePath.startsWith("resumes/")) {
      const { error: removeErr } = await auth.supabase.storage
        .from("portfolio-public")
        .remove([storagePath]);
      if (removeErr) {
        console.warn("[resume] Storage cleanup skipped:", removeErr.message);
      }
    }

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "resume", id);

    revalidatePath("/resume");
    revalidatePath("/admin/resume");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete resume.",
    };
  }
}
