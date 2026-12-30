import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { isValidBucket, sanitizeStoragePath } from "@/lib/storage/upload";

export const dynamic = "force-dynamic";

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { bucket?: unknown; path?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!isValidBucket(body.bucket)) {
    return NextResponse.json({ error: "Invalid bucket." }, { status: 400 });
  }

  const safePath = sanitizeStoragePath(typeof body.path === "string" ? body.path : null);
  if (!safePath) {
    return NextResponse.json({ error: "Invalid storage path." }, { status: 400 });
  }

  const { error } = await auth.supabase.storage.from(body.bucket).remove([safePath]);
  if (error) {
    console.error("[storage/object] Delete failed:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "storage", safePath, {
    bucket: body.bucket,
  });

  return NextResponse.json({ success: true });
}
