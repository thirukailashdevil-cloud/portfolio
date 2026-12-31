"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useBranding } from "@/components/branding/BrandingProvider";
import { RTLogo } from "@/components/ui/RTLogo";
import { saveBrandingLogoAction } from "@/lib/actions/branding";
import {
  uploadLogoFile,
  deleteStorageObject,
  MAX_LOGO_SIZE_BYTES,
  MAX_SVG_LOGO_SIZE_BYTES,
} from "@/lib/storage/upload";
import { AnimatedFeedback, AnimatedModal, UploadProgressBar } from "./AdminFeedback";
import { Pencil, Upload, Trash2, Loader2, CheckCircle2, Image as ImageIcon, ShieldCheck } from "lucide-react";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function validateImageDimensions(file: File): Promise<{ ok: true; width: number; height: number } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      URL.revokeObjectURL(objectUrl);
      if (width <= 0 || height <= 0) {
        resolve({ ok: false, error: "Could not read image dimensions. File may be corrupted." });
      } else if (width > 4096 || height > 4096) {
        resolve({ ok: false, error: "Logo dimensions must not exceed 4096 × 4096 pixels." });
      } else {
        resolve({ ok: true, width, height });
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ ok: false, error: "Selected file is not a valid or readable image." });
    };
    img.src = objectUrl;
  });
}

export function LogoEditorCard() {
  const router = useRouter();
  const { branding, setBranding } = useBranding();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [stagedUrl, setStagedUrl] = useState<string | null>(branding.logo_url);
  const [stagedPath, setStagedPath] = useState<string | null>(branding.logo_storage_path);
  const [uploadedPathsThisSession, setUploadedPathsThisSession] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [dimensions, setDimensions] = useState<string | null>(null);
  const [modalFeedback, setModalFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [cardFeedback, setCardFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function openModal() {
    setStagedUrl(branding.logo_url);
    setStagedPath(branding.logo_storage_path);
    setUploadedPathsThisSession([]);
    setDimensions(null);
    setModalFeedback(null);
    setCardFeedback(null);
    setOpen(true);
  }

  async function closeModalAndDiscard() {
    // Clean up any newly uploaded temp logo from this modal session that wasn't saved
    const orphans = uploadedPathsThisSession.filter((p) => p !== branding.logo_storage_path);
    await Promise.all(
      orphans.map((p) => deleteStorageObject("portfolio-public", p).catch(() => {}))
    );
    setUploadedPathsThisSession([]);
    setUploadProgress(null);
    setOpen(false);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setModalFeedback(null);
    setDimensions(null);

    const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
    if (!ALLOWED_TYPES.has(file.type) && !isSvg) {
      setModalFeedback({
        type: "error",
        text: "Unsupported format. Please upload PNG, JPG/JPEG, WebP, or a safe SVG logo.",
      });
      return;
    }

    const maxBytes = isSvg ? MAX_SVG_LOGO_SIZE_BYTES : MAX_LOGO_SIZE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      setModalFeedback({
        type: "error",
        text: isSvg
          ? "SVG logo must be between 1 byte and 512 KB."
          : "Logo image must be between 1 byte and 2 MB.",
      });
      return;
    }

    // Validate image integrity & dimensions before uploading (keeps existing logo intact if invalid)
    if (!isSvg) {
      const dimCheck = await validateImageDimensions(file);
      if (!dimCheck.ok) {
        setModalFeedback({ type: "error", text: dimCheck.error });
        return;
      }
      setDimensions(`${dimCheck.width} × ${dimCheck.height} px`);
    } else {
      setDimensions("Vector SVG (sanitized on server)");
    }

    setUploadProgress(0);
    const res = await uploadLogoFile({ file, onProgress: setUploadProgress });

    if (res.success && res.data.publicUrl) {
      setStagedUrl(res.data.publicUrl);
      setStagedPath(res.data.path);
      setUploadedPathsThisSession((prev) => [...prev, res.data.path]);
      setModalFeedback({
        type: "success",
        text: "Logo uploaded and ready for preview. Click Save Changes to publish everywhere.",
      });
    } else {
      setModalFeedback({
        type: "error",
        text: res.success ? "Failed to resolve uploaded logo URL." : res.error,
      });
    }
    setTimeout(() => setUploadProgress(null), 500);
  }

  async function handleSave() {
    setSaving(true);
    setModalFeedback(null);

    try {
      const res = await saveBrandingLogoAction({
        logo_url: stagedUrl,
        logo_storage_path: stagedPath,
      });

      if (res.success && res.data) {
        // Delete any intermediate uploads created during this modal session besides the saved one
        const unused = uploadedPathsThisSession.filter((p) => p !== res.data?.logo_storage_path);
        await Promise.all(
          unused.map((p) => deleteStorageObject("portfolio-public", p).catch(() => {}))
        );
        setBranding(res.data);
        setUploadedPathsThisSession([]);
        setOpen(false);
        setCardFeedback({
          type: "success",
          text: res.message || "Website logo updated across all pages.",
        });
        router.refresh();
      } else {
        setModalFeedback({
          type: "error",
          text: res.error || "Failed to save website logo.",
        });
      }
    } catch {
      setModalFeedback({
        type: "error",
        text: "Unexpected error saving website logo.",
      });
    } finally {
      setSaving(false);
    }
  }

  const hasChanges =
    stagedUrl !== branding.logo_url || stagedPath !== branding.logo_storage_path;

  return (
    <div className="space-y-3">
      <AnimatedFeedback feedback={cardFeedback} onDismiss={() => setCardFeedback(null)} />

      <div className="p-5 sm:p-6 rounded-2xl elevated-card flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          {/* Current Logo Preview Container */}
          <div className="w-16 h-16 rounded-2xl border border-white/10 bg-black flex items-center justify-center p-2 shrink-0 shadow-[0_0_24px_-10px_rgba(0,102,255,0.65)]">
            <RTLogo
              size="md"
              href=""
              showWordmark={false}
              logoUrlOverride={branding.logo_url}
            />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#00E5FF] font-semibold">
                Website Branding
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-border bg-background-alt text-muted">
                {branding.logo_url ? "Custom Logo Active" : "Default RT Monogram"}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-foreground truncate">
              {branding.site_name}
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Synced automatically across Navbar, Footer, Loading Screen, and Admin Panel.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-electric font-semibold text-xs shrink-0 self-start sm:self-center"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Edit Logo</span>
        </button>
      </div>

      {/* Edit Logo Modal */}
      <AnimatedModal
        open={open}
        onClose={closeModalAndDiscard}
        title="Edit Website Logo"
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-6">
          <AnimatedFeedback
            feedback={modalFeedback}
            onDismiss={() => setModalFeedback(null)}
          />

          {/* Current vs Staged Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-border bg-background-alt space-y-3 text-center">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                Current Published Logo
              </span>
              <div className="h-28 rounded-xl border border-white/10 bg-black flex items-center justify-center p-4">
                {branding.logo_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={branding.logo_url}
                    alt="Current logo"
                    className="max-h-20 w-auto max-w-full object-contain"
                  />
                ) : (
                  <RTLogo size="lg" href="" showWordmark={false} logoUrlOverride={null} />
                )}
              </div>
              <span className="text-[11px] font-mono text-muted block">
                {branding.logo_url ? "Uploaded image" : "Monogram fallback"}
              </span>
            </div>

            <div className="p-5 rounded-2xl border border-[#00E5FF]/35 bg-[#05070A] space-y-3 text-center">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#00E5FF] block">
                New Logo Preview
              </span>
              <div
                className="h-28 rounded-xl border border-white/10 flex items-center justify-center p-4"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #0d1117 25%, transparent 25%), linear-gradient(-45deg, #0d1117 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #0d1117 75%), linear-gradient(-45deg, transparent 75%, #0d1117 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                  backgroundColor: "#000000",
                }}
              >
                {stagedUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={stagedUrl}
                    alt="New logo preview"
                    className="max-h-20 w-auto max-w-full object-contain"
                  />
                ) : (
                  <RTLogo size="lg" href="" showWordmark={false} logoUrlOverride={null} />
                )}
              </div>
              <span className="text-[11px] font-mono text-muted block">
                {dimensions || (stagedUrl ? "Transparency preserved" : "Will use RT monogram")}
              </span>
            </div>
          </div>

          {/* Upload Progress */}
          <UploadProgressBar progress={uploadProgress} label="Uploading logo to Supabase Storage..." />

          {/* Upload & Controls */}
          <div className="p-4 rounded-2xl border border-dashed border-white/15 bg-black/50 space-y-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                onChange={handleFileSelect}
                disabled={uploadProgress !== null || saving}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadProgress !== null || saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-electric text-xs font-semibold disabled:opacity-50"
              >
                {uploadProgress !== null ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{stagedUrl ? "Replace Logo" : "Upload New Logo"}</span>
              </button>

              {stagedUrl && (
                <button
                  type="button"
                  disabled={uploadProgress !== null || saving}
                  onClick={() => {
                    setStagedUrl(null);
                    setStagedPath(null);
                    setDimensions(null);
                    setModalFeedback({
                      type: "success",
                      text: "Uploaded logo cleared from preview. Click Save Changes to restore the default RT monogram.",
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-400 text-xs font-semibold hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Uploaded Logo</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-muted">
              <span className="inline-flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-[#00E5FF]" />
                PNG, JPG, WebP (max 2 MB)
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00E5FF]" />
                SVG (max 512 KB, server-sanitized)
              </span>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={closeModalAndDiscard}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploadProgress !== null || !hasChanges}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-electric font-bold text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </AnimatedModal>
    </div>
  );
}
