import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { buildSafeStoragePath, MAX_SVG_LOGO_SIZE_BYTES } from "@/lib/storage/upload";
import { sanitizeSvgLogo } from "@/lib/branding";

export const dynamic = "force-dynamic";

/**
 * Admin-only SVG logo upload endpoint with strict server-side XML sanitization.
 * Raster logos (PNG/JPG/WebP) use direct signed uploads via /api/storage/signed-upload.
 */
export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No SVG logo file provided." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_SVG_LOGO_SIZE_BYTES) {
    return NextResponse.json(
      { error: "SVG logo must be between 1 byte and 512 KB." },
      { status: 400 }
    );
  }

  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".svg")) {
    return NextResponse.json(
      { error: "Only .svg files are accepted by this endpoint." },
      { status: 400 }
    );
  }

  const rawText = await file.text();
  const sanitized = sanitizeSvgLogo(rawText);
  if (!sanitized.ok) {
    return NextResponse.json({ error: sanitized.error }, { status: 400 });
  }

  const pathResult = buildSafeStoragePath("branding", file.name, "image/svg+xml");
  if ("error" in pathResult) {
    return NextResponse.json({ error: pathResult.error }, { status: 400 });
  }

  const payload = Buffer.from(sanitized.svg, "utf8");
  const { error } = await auth.supabase.storage
    .from("portfolio-public")
    .upload(pathResult.path, payload, {
      contentType: "image/svg+xml",
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    console.error("[storage/upload-logo] Upload failed:", error.message);
    const isMimeRejection =
      error.message.toLowerCase().includes("mime") ||
      error.message.toLowerCase().includes("not supported");
    return NextResponse.json(
      {
        error: isMimeRejection
          ? "SVG MIME type is not yet enabled on the Supabase portfolio-public bucket. Upload a PNG/WebP logo or apply migration 20261231000000_add_branding_logo_and_about_settings.sql."
          : error.message,
      },
      { status: isMimeRejection ? 400 : 500 }
    );
  }

  const { data: urlData } = auth.supabase.storage
    .from("portfolio-public")
    .getPublicUrl(pathResult.path);

  await logAdminActivity(auth.supabase, auth.user.id, "UPLOAD_LOGO_SVG", "storage", pathResult.path, {
    bucket: "portfolio-public",
    fileSize: payload.length,
  });

  return NextResponse.json(
    {
      success: true,
      bucket: "portfolio-public",
      path: pathResult.path,
      publicUrl: urlData.publicUrl,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
