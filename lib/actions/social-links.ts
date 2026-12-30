"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid, sanitizeUrl } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { SocialLink, ActionResult } from "@/lib/db/types";

export async function upsertSocialLinkAction(
  linkData: Partial<SocialLink>
): Promise<ActionResult<SocialLink>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const platform = (linkData.platform || "").trim();
  const safeUrl = sanitizeUrl(linkData.url, { allowMailto: true });

  if (platform.length < 1 || platform.length > 60) {
    return { success: false, error: "Platform name must be 1 to 60 characters." };
  }
  if (!safeUrl) {
    return { success: false, error: "URL must be a valid http(s) or mailto link." };
  }

  const payload = {
    platform,
    url: safeUrl,
    icon: linkData.icon?.trim() || "Link",
    display_order: Number.isFinite(linkData.display_order) ? Number(linkData.display_order) : 0,
    is_visible: linkData.is_visible ?? true,
  };

  try {
    const isNew = !linkData.id;
    if (!isNew && !isValidUuid(linkData.id)) {
      return { success: false, error: "Invalid social link ID." };
    }

    const result = isNew
      ? await auth.supabase.from("social_links").insert(payload).select().single()
      : await auth.supabase
          .from("social_links")
          .update(payload)
          .eq("id", linkData.id!)
          .select()
          .single();

    if (result.error) return { success: false, error: result.error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "social_link",
      result.data.id,
      { platform }
    );

    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/admin/social-links");
    return { success: true, data: result.data as SocialLink };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save social link.",
    };
  }
}

export async function deleteSocialLinkAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid social link ID." };

  try {
    const { error } = await auth.supabase.from("social_links").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "social_link", id);

    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/admin/social-links");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete social link.",
    };
  }
}
