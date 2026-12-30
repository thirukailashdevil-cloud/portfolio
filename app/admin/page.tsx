import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminIndexPage() {
  const auth = await requireAdmin();
  if (auth.ok) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
