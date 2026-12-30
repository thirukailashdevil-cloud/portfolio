import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminMessages } from "@/lib/db/admin-queries";
import { MessagesManager } from "@/components/admin/MessagesManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminMessages(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Contact Form Inquiries & Messages
        </h2>
        <p className="text-xs text-muted">
          Review incoming visitor requests, manage reply states, archive correspondence, and filter submissions.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load contact messages"
          message={res.error || "Database query failed."}
        />
      ) : (
        <MessagesManager initialMessages={res.data} />
      )}
    </div>
  );
}
