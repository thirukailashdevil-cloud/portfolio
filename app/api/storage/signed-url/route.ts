import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { isValidBucket, sanitizeStoragePath } from "@/lib/storage/upload";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bucket = request.nextUrl.searchParams.get("bucket");
  const rawPath = request.nextUrl.searchParams.get("path");

  if (!isValidBucket(bucket)) {
    return NextResponse.json({ error: "Invalid bucket." }, { status: 400 });
  }

  const safePath = sanitizeStoragePath(rawPath);
  if (!safePath) {
    return NextResponse.json({ error: "Invalid storage path." }, { status: 400 });
  }

  const { data, error } = await auth.supabase.storage
    .from(bucket)
    .createSignedUrl(safePath, 300);

  if (error || !data?.signedUrl) {
    console.error("[storage/signed-url] Failed:", error?.message);
    return NextResponse.json(
      { error: error?.message || "Unable to create signed read URL." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { signedUrl: data.signedUrl, expiresIn: 300 },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
