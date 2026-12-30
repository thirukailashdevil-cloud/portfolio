import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminSocialLinks } from "@/lib/db/admin-queries";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { AdminErrorState } from "@/components/admin/AdminFeedback";

export const dynamic = "force-dynamic";

export default async function AdminSocialLinksPage() {
  const { supabase } = await requireAdminOrRedirect();
  const res = await getAdminSocialLinks(supabase);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Social Links & Connect Directory
        </h2>
        <p className="text-xs text-muted">
          Manage social media destinations and communication channels linked across the public header, footer, and contact page.
        </p>
      </div>

      {res.status === "error" ? (
        <AdminErrorState
          title="Unable to load social links"
          message={res.error || "Database query failed."}
        />
      ) : (
        <SocialLinksManager initialLinks={res.data} />
      )}
    </div>
  );
}
