import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import {
  buildSafeStoragePath,
  isValidBucket,
  isValidFolder,
  MAX_UPLOAD_SIZE_BYTES,
} from "@/lib/storage/upload";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    bucket?: unknown;
    folder?: unknown;
    fileName?: unknown;
    contentType?: unknown;
    fileSize?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { bucket, folder, fileName, contentType, fileSize } = body;

  if (!isValidBucket(bucket)) {
    return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
  }
  if (!isValidFolder(folder)) {
    return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
  }
  // Never allow resumes meant for public download to accidentally be placed wrongly?
  // Allow private resumes if admin explicitly archives them, otherwise allow certificates in both.
  if (typeof fileName !== "string" || !fileName.trim()) {
    return NextResponse.json({ error: "Valid file name is required." }, { status: 400 });
  }
  if (typeof contentType !== "string" || !contentType.trim()) {
    return NextResponse.json({ error: "Valid MIME type is required." }, { status: 400 });
  }
  // SVG files MUST go through /api/storage/upload-logo for server-side sanitization
  if (contentType.trim().toLowerCase() === "image/svg+xml") {
    return NextResponse.json(
      { error: "SVG uploads must use the sanitized /api/storage/upload-logo endpoint." },
      { status: 400 }
    );
  }
  const maxBytes = folder === "branding" ? 2 * 1024 * 1024 : MAX_UPLOAD_SIZE_BYTES;
  if (typeof fileSize !== "number" || fileSize <= 0 || fileSize > maxBytes) {
    return NextResponse.json(
      {
        error:
          folder === "branding"
            ? "Logo file size must be between 1 byte and 2 MB."
            : "File size must be between 1 byte and 10 MB.",
      },
      { status: 400 }
    );
  }

  const pathResult = buildSafeStoragePath(folder, fileName.trim(), contentType.trim());
  if ("error" in pathResult) {
    return NextResponse.json({ error: pathResult.error }, { status: 400 });
  }

  const { data, error } = await auth.supabase.storage
    .from(bucket)
    .createSignedUploadUrl(pathResult.path);

  if (error || !data?.signedUrl) {
    console.error("[storage/signed-upload] Failed:", error?.message);
    return NextResponse.json(
      { error: error?.message || "Failed to generate signed upload URL." },
      { status: 500 }
    );
  }

  const publicUrl =
    bucket === "portfolio-public"
      ? auth.supabase.storage.from(bucket).getPublicUrl(pathResult.path).data.publicUrl
      : null;

  await logAdminActivity(auth.supabase, auth.user.id, "UPLOAD_URL", "storage", pathResult.path, {
    bucket,
    folder,
    contentType,
    fileSize,
  });

  return NextResponse.json(
    {
      signedUrl: data.signedUrl,
      token: data.token,
      bucket,
      path: pathResult.path,
      publicUrl,
      privateRef: bucket === "portfolio-private" ? `private:${pathResult.path}` : null,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
