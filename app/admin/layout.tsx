import React from "react";
import { AdminLayoutClient } from "@/components/admin/AdminLayoutClient";
import { getPublicSiteUrl, isSupabaseConfigured } from "@/lib/env";

export const metadata = {
  title: "Admin CMS – R.N. THIRUKAILASH",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminLayoutClient
      supabaseConfigured={isSupabaseConfigured()}
      publicSiteUrl={getPublicSiteUrl()}
    >
      {children}
    </AdminLayoutClient>
  );
}
