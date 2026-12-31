export const STORAGE_BUCKETS = ["portfolio-public", "portfolio-private"] as const;
export type StorageBucket = (typeof STORAGE_BUCKETS)[number];

export const STORAGE_FOLDERS = [
  "avatars",
  "branding",
  "projects",
  "achievements",
  "certificates",
  "resumes",
] as const;
export type StorageFolder = (typeof STORAGE_FOLDERS)[number];

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB raster logo
export const MAX_SVG_LOGO_SIZE_BYTES = 512 * 1024; // 512 KB sanitized SVG logo

export const ALLOWED_MIME_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
  "image/svg+xml": ["svg"],
  "application/pdf": ["pdf"],
};

export const FOLDER_ALLOWED_MIMES: Record<StorageFolder, string[]> = {
  avatars: ["image/jpeg", "image/png", "image/webp"],
  branding: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
  projects: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  achievements: ["image/jpeg", "image/png", "image/webp"],
  certificates: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  resumes: ["application/pdf"],
};

export function isValidBucket(value: unknown): value is StorageBucket {
  return typeof value === "string" && (STORAGE_BUCKETS as readonly string[]).includes(value);
}

export function isValidFolder(value: unknown): value is StorageFolder {
  return typeof value === "string" && (STORAGE_FOLDERS as readonly string[]).includes(value);
}

export function sanitizeStoragePath(path: string | null | undefined): string | null {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.includes("..") || trimmed.includes("\\") || trimmed.includes("\0")) {
    return null;
  }
  if (!/^[a-zA-Z0-9._\-/]+$/.test(trimmed)) return null;
  const segments = trimmed.split("/");
  if (segments.length < 2) return null;
  if (!isValidFolder(segments[0])) return null;
  return trimmed;
}

export function buildSafeStoragePath(
  folder: StorageFolder,
  fileName: string,
  contentType: string
): { path: string } | { error: string } {
  const allowedExts = ALLOWED_MIME_EXTENSIONS[contentType];
  if (!allowedExts) {
    return { error: `Unsupported file type: ${contentType}` };
  }
  if (!FOLDER_ALLOWED_MIMES[folder].includes(contentType)) {
    return { error: `File type ${contentType} is not permitted for ${folder}.` };
  }

  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) {
    return { error: "File must have a valid extension." };
  }

  const rawBase = fileName.slice(0, lastDot);
  const rawExt = fileName.slice(lastDot + 1).toLowerCase();

  if (!allowedExts.includes(rawExt)) {
    return {
      error: `File extension .${rawExt} does not match content type ${contentType}.`,
    };
  }

  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "asset";

  const unique = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  return { path: `${folder}/${unique}-${safeBase}.${rawExt}` };
}

export interface SignedUploadResult {
  bucket: StorageBucket;
  path: string;
  publicUrl: string | null;
  privateRef: string | null;
}

/**
 * Uploads a file directly from the browser to Supabase Storage via a
 * server-authorized signed upload URL, avoiding Vercel Server Action body limits.
 */
export async function uploadFileWithProgress(params: {
  file: File;
  bucket: StorageBucket;
  folder: StorageFolder;
  onProgress?: (percent: number) => void;
}): Promise<{ success: true; data: SignedUploadResult } | { success: false; error: string }> {
  const { file, bucket, folder, onProgress } = params;

  if (file.size <= 0) {
    return { success: false, error: "Selected file is empty." };
  }
  const maxAllowed = folder === "branding" ? MAX_LOGO_SIZE_BYTES : MAX_UPLOAD_SIZE_BYTES;
  if (file.size > maxAllowed) {
    return {
      success: false,
      error: `File exceeds the ${Math.round(maxAllowed / (1024 * 1024))} MB size limit.`,
    };
  }
  if (!FOLDER_ALLOWED_MIMES[folder].includes(file.type)) {
    return {
      success: false,
      error: `File type "${file.type || "unknown"}" is not allowed here.`,
    };
  }

  onProgress?.(5);

  const metaRes = await fetch("/api/storage/signed-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket,
      folder,
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
    }),
  });

  const meta = (await metaRes.json().catch(() => null)) as
    | {
        signedUrl?: string;
        path?: string;
        bucket?: StorageBucket;
        publicUrl?: string | null;
        privateRef?: string | null;
        error?: string;
      }
    | null;

  if (!metaRes.ok || !meta?.signedUrl || !meta.path) {
    return {
      success: false,
      error: meta?.error || `Failed to prepare upload (HTTP ${metaRes.status}).`,
    };
  }

  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", meta.signedUrl!);
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round(5 + (event.loaded / event.total) * 90));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve({
          success: true,
          data: {
            bucket: meta.bucket || bucket,
            path: meta.path!,
            publicUrl: meta.publicUrl || null,
            privateRef: meta.privateRef || null,
          },
        });
      } else {
        resolve({
          success: false,
          error: `Upload failed with status ${xhr.status}.`,
        });
      }
    };

    xhr.onerror = () => {
      resolve({
        success: false,
        error: "Network error while uploading file to storage.",
      });
    };

    xhr.onabort = () => {
      resolve({
        success: false,
        error: "Upload was cancelled.",
      });
    };

    xhr.send(file);
  });
}

/**
 * Routes SVG logos through the server sanitizer endpoint (/api/storage/upload-logo)
 * and raster logos (PNG/JPG/WebP) through signed direct uploads.
 */
export async function uploadLogoFile(params: {
  file: File;
  onProgress?: (percent: number) => void;
}): Promise<{ success: true; data: SignedUploadResult } | { success: false; error: string }> {
  const { file, onProgress } = params;
  const isSvg =
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");

  if (!isSvg) {
    return uploadFileWithProgress({
      file,
      bucket: "portfolio-public",
      folder: "branding",
      onProgress,
    });
  }

  if (file.size <= 0) return { success: false, error: "Selected SVG file is empty." };
  if (file.size > MAX_SVG_LOGO_SIZE_BYTES) {
    return { success: false, error: "SVG logo exceeds the 512 KB size limit." };
  }

  onProgress?.(20);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/storage/upload-logo", {
    method: "POST",
    body: formData,
  });
  const body = (await res.json().catch(() => null)) as
    | { path?: string; publicUrl?: string; error?: string }
    | null;

  if (!res.ok || !body?.publicUrl || !body.path) {
    return {
      success: false,
      error: body?.error || `Failed to upload SVG logo (HTTP ${res.status}).`,
    };
  }

  onProgress?.(100);
  return {
    success: true,
    data: {
      bucket: "portfolio-public",
      path: body.path,
      publicUrl: body.publicUrl,
      privateRef: null,
    },
  };
}

export async function deleteStorageObject(
  bucket: StorageBucket,
  path: string
): Promise<{ success: boolean; error?: string }> {
  const res = await fetch("/api/storage/object", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bucket, path }),
  });
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  if (!res.ok) {
    return { success: false, error: body?.error || `Failed to delete file (HTTP ${res.status}).` };
  }
  return { success: true };
}

export async function getPrivateSignedUrl(
  path: string
): Promise<{ success: true; signedUrl: string } | { success: false; error: string }> {
  const params = new URLSearchParams({ bucket: "portfolio-private", path });
  const res = await fetch(`/api/storage/signed-url?${params.toString()}`);
  const body = (await res.json().catch(() => null)) as { signedUrl?: string; error?: string } | null;
  if (!res.ok || !body?.signedUrl) {
    return { success: false, error: body?.error || "Unable to generate signed URL." };
  }
  return { success: true, signedUrl: body.signedUrl };
}

export function extractPublicStoragePath(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/portfolio-public/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return sanitizeStoragePath(decodeURIComponent(raw));
}
