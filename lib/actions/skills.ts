"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Skill, SkillCategory, ActionResult } from "@/lib/db/types";

export async function upsertSkillCategoryAction(
  categoryData: Partial<SkillCategory>
): Promise<ActionResult<SkillCategory>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const name = (categoryData.name || "").trim();
  if (name.length < 2 || name.length > 80) {
    return { success: false, error: "Category name must be 2 to 80 characters." };
  }

  const payload = {
    name,
    display_order: Number.isFinite(categoryData.display_order)
      ? Number(categoryData.display_order)
      : 0,
  };

  try {
    const isNew = !categoryData.id;
    if (!isNew && !isValidUuid(categoryData.id)) {
      return { success: false, error: "Invalid category ID." };
    }

    const result = isNew
      ? await auth.supabase.from("skill_categories").insert(payload).select().single()
      : await auth.supabase
          .from("skill_categories")
          .update(payload)
          .eq("id", categoryData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "skill_category",
      result.data.id,
      { name }
    );

    revalidatePath("/");
    revalidatePath("/skills");
    revalidatePath("/resume");
    revalidatePath("/admin/skills");
    return { success: true, data: result.data as SkillCategory };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save skill category.",
    };
  }
}

export async function deleteSkillCategoryAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid category ID." };

  try {
    const { count, error: countError } = await auth.supabase
      .from("skills")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

    if (countError) return { success: false, error: countError.message };
    if ((count ?? 0) > 0) {
      return {
        success: false,
        error: `Cannot delete category while ${count} skill(s) belong to it. Move or delete those skills first.`,
      };
    }

    const { error } = await auth.supabase.from("skill_categories").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "skill_category", id);

    revalidatePath("/");
    revalidatePath("/skills");
    revalidatePath("/resume");
    revalidatePath("/admin/skills");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete skill category.",
    };
  }
}

export async function upsertSkillAction(
  skillData: Partial<Skill>
): Promise<ActionResult<Skill>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const name = (skillData.name || "").trim();
  if (name.length < 1 || name.length > 80) {
    return { success: false, error: "Skill name must be 1 to 80 characters." };
  }
  if (!isValidUuid(skillData.category_id)) {
    return { success: false, error: "Please select a valid skill category." };
  }

  const payload = {
    category_id: skillData.category_id!,
    name,
    icon: skillData.icon?.trim() || "Code2",
    is_featured: Boolean(skillData.is_featured),
    display_order: Number.isFinite(skillData.display_order) ? Number(skillData.display_order) : 0,
    is_enabled: skillData.is_enabled ?? true,
    updated_at: new Date().toISOString(),
  };

  try {
    const isNew = !skillData.id;
    if (!isNew && !isValidUuid(skillData.id)) {
      return { success: false, error: "Invalid skill ID." };
    }

    const result = isNew
      ? await auth.supabase.from("skills").insert(payload).select().single()
      : await auth.supabase.from("skills").update(payload).eq("id", skillData.id!).select().single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "skill",
      result.data.id,
      { name }
    );

    revalidatePath("/");
    revalidatePath("/skills");
    revalidatePath("/resume");
    revalidatePath("/admin/skills");
    revalidatePath("/admin/dashboard");
    return { success: true, data: result.data as Skill };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save skill.",
    };
  }
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid skill ID." };

  try {
    const { error } = await auth.supabase.from("skills").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "skill", id);

    revalidatePath("/");
    revalidatePath("/skills");
    revalidatePath("/resume");
    revalidatePath("/admin/skills");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete skill.",
    };
  }
}

export async function toggleSkillStatusAction(
  id: string,
  isEnabled: boolean
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid skill ID." };

  try {
    const { error } = await auth.supabase
      .from("skills")
      .update({ is_enabled: isEnabled, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE_STATUS", "skill", id, {
      is_enabled: isEnabled,
    });

    revalidatePath("/");
    revalidatePath("/skills");
    revalidatePath("/resume");
    revalidatePath("/admin/skills");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update skill visibility.",
    };
  }
}
