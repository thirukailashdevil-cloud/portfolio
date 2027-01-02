"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { GallerySettingsConfig } from "@/lib/branding";
import { saveGallerySettingsAction } from "@/lib/actions/home";
import { uploadFileWithProgress } from "@/lib/storage/upload";
import { AnimatedFeedback, UploadProgressBar } from "./AdminFeedback";
import {
  Camera,
  Trash2,
  Save,
  Loader2,
  ExternalLink,
  Images,
  Eye,
  EyeOff,
} from "lucide-react";

export interface AdminGalleryPreviewItem {
  id: string;
  title: string;
  source: "Project" | "Achievement" | "Profile";
  imageUrl: string;
  manageHref: string;
}

export function GalleryManager({
  initialSettings,
  items,
}: {
  initialSettings: GallerySettingsConfig;
  items: AdminGalleryPreviewItem[];
}) {
  const [form, setForm] = useState<GallerySettingsConfig>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFeedback(null);
    setUploadProgress(0);

    try {
      const res = await uploadFileWithProgress({
        file,
        bucket: "portfolio-public",
        folder: "projects",
        onProgress: setUploadProgress,
      });

      if (res.success && res.data.publicUrl) {
        setForm((prev) => ({ ...prev, cover_image_url: res.data.publicUrl }));
        setFeedback({
          type: "success",
          text: "Gallery banner image uploaded. Click Save Gallery Settings to publish it.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.success ? "Failed to resolve uploaded image URL." : res.error,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Banner upload failed." });
    } finally {
      setTimeout(() => setUploadProgress(null), 500);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await saveGallerySettingsAction(form);
      if (res.success && res.data) {
        setForm(res.data);
        setFeedback({ type: "success", text: res.message || "Gallery settings saved." });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save Gallery settings." });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error saving Gallery settings." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Banner Configuration Form */}
      <form onSubmit={handleSave} className="p-6 rounded-2xl elevated-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h3 className="font-bold text-base text-foreground">Gallery Banner Settings</h3>
            <p className="text-xs text-muted">
              Controls the full-width Gallery teaser banner shown on the public homepage.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_visible}
              onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
              className="rounded border-border text-[#0066FF]"
            />
            <span className="inline-flex items-center gap-1.5">
              {form.is_visible ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#00E5FF]" /> Visible
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" /> Hidden
                </>
              )}
            </span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative w-full sm:w-56 aspect-[16/9] rounded-xl overflow-hidden border border-border bg-black shrink-0">
            {form.cover_image_url ? (
              <Image
                src={form.cover_image_url}
                alt="Gallery banner cover"
                fill
                className="object-cover grayscale"
                sizes="224px"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-muted text-[11px] font-mono">
                <Images className="w-5 h-5 mb-1 text-[#00E5FF]/60" />
                Auto (First Project Cover)
              </div>
            )}
          </div>
          <div className="flex-1 w-full space-y-2.5">
            <p className="text-xs text-muted">
              Upload a wide atmospheric background image for the homepage Gallery banner (optional).
            </p>
            <UploadProgressBar progress={uploadProgress} label="Uploading banner..." />
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 text-xs font-semibold text-foreground cursor-pointer">
                <Camera className="w-4 h-4 text-[#00E5FF]" />
                <span>{uploadProgress !== null ? "Uploading..." : "Upload Banner Cover"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCoverUpload}
                  disabled={uploadProgress !== null}
                  className="hidden"
                />
              </label>
              {form.cover_image_url && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, cover_image_url: null }))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Use Auto Cover</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Heading Word 1</label>
            <input
              type="text"
              value={form.heading_prefix}
              onChange={(e) => setForm({ ...form, heading_prefix: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Gradient Word</label>
            <input
              type="text"
              value={form.heading_accent}
              onChange={(e) => setForm({ ...form, heading_accent: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Button Label</label>
            <input
              type="text"
              value={form.button_label}
              onChange={(e) => setForm({ ...form, button_label: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Display Order</label>
            <input
              type="number"
              step="0.1"
              value={form.display_order}
              onChange={(e) =>
                setForm({
                  ...form,
                  display_order: parseFloat(e.target.value) || 3.1,
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono text-foreground"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Banner Caption</label>
          <input
            type="text"
            value={form.banner_title}
            onChange={(e) => setForm({ ...form, banner_title: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadProgress !== null}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-electric font-bold text-xs disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Gallery Settings</span>
          </button>
        </div>
      </form>

      {/* Curated Collection Media Browser */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-foreground">
              Curated Collection Media ({items.length})
            </h3>
            <p className="text-xs text-muted">
              Images shown on the public <span className="font-mono">/gallery</span> page are automatically pulled from your Projects, Achievements, and Profile. Click any card to edit its source.
            </p>
          </div>
        </div>

        {items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <Link
                key={item.id}
                href={item.manageHref}
                className="group rounded-2xl border border-border bg-card overflow-hidden hover:border-[#00E5FF]/50 transition-colors"
              >
                <div className="relative aspect-[16/10] w-full bg-black overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase text-[#00E5FF] block">
                      {item.source}
                    </span>
                    <span className="text-xs font-semibold text-foreground block truncate">
                      {item.title}
                    </span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-[#00E5FF] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted">
            No public images uploaded yet. Add covers in Projects, certificates in Achievements, or portraits in Home/About Me.
          </div>
        )}
      </div>
    </div>
  );
}
