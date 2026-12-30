"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidUuid } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/db/types";

const VALID_STATUSES = ["unread", "read", "replied", "archived"] as const;

export async function updateMessageStatusAction(
  id: string,
  status: "unread" | "read" | "replied" | "archived"
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid message ID." };
  if (!VALID_STATUSES.includes(status)) {
    return { success: false, error: "Invalid status value." };
  }

  try {
    const { error } = await auth.supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", id);

    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "UPDATE_STATUS", "contact_messages", id, {
      status,
    });

    revalidatePath("/admin/messages");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update message status.",
    };
  }
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid message ID." };

  try {
    const { error } = await auth.supabase.from("contact_messages").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "contact_messages", id);

    revalidatePath("/admin/messages");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete message.",
    };
  }
}
