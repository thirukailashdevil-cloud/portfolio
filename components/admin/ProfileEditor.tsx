"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Profile } from "@/lib/db/types";
import { updateProfileAction } from "@/lib/actions/profile";
import { uploadFileWithProgress } from "@/lib/storage/upload";
import { AnimatedFeedback, UploadProgressBar } from "./AdminFeedback";
import { Save, Loader2, Camera } from "lucide-react";

export function ProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFeedback(null);
    setUploadProgress(0);

    try {
      const res = await uploadFileWithProgress({
        file,
        bucket: "portfolio-public",
        folder: "avatars",
        onProgress: setUploadProgress,
      });

      if (res.success && res.data.publicUrl) {
        setProfile((prev) => ({ ...prev, avatar_url: res.data.publicUrl }));
        setFeedback({
          type: "success",
          text: "Photograph uploaded to Supabase Storage. Click Save Profile Changes to apply.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.success ? "Failed to resolve public URL." : res.error,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error uploading photograph." });
    } finally {
      setTimeout(() => setUploadProgress(null), 500);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await updateProfileAction(profile);
      if (res.success) {
        if (res.data) setProfile(res.data);
        setFeedback({
          type: "success",
          text: "Profile updated in Supabase and public pages refreshed.",
        });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to update profile." });
      }
    } catch {
      setFeedback({ type: "error", text: "An error occurred while saving profile." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Avatar & Monogram Section */}
      <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-border bg-slate-900 flex items-center justify-center shrink-0">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={profile.full_name || "Profile"}
              fill
              className="object-cover"
              sizes="112px"
            />
          ) : (
            <div className="text-center font-mono font-black text-2xl tracking-tighter">
              <span className="text-white">R</span>
              <span className="text-[#00E5FF]">T</span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 text-center sm:text-left flex-1 w-full">
          <h3 className="font-bold text-sm text-foreground">Profile Photograph</h3>
          <p className="text-xs text-muted max-w-md">
            Upload a JPEG, PNG, or WebP portrait (max 10 MB) via signed direct upload to replace the monogram placeholder.
          </p>

          <UploadProgressBar progress={uploadProgress} label="Uploading portrait..." />

          <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted-background text-xs font-semibold text-foreground cursor-pointer transition-colors">
              <Camera className="w-4 h-4 text-primary" />
              <span>{uploadProgress !== null ? "Uploading..." : "Upload New Photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                disabled={uploadProgress !== null}
                className="hidden"
              />
            </label>
            {profile.avatar_url && (
              <button
                type="button"
                onClick={() => setProfile((prev) => ({ ...prev, avatar_url: null }))}
                className="px-3 py-2 rounded-xl border border-border text-xs text-muted hover:text-rose-500 transition-colors"
              >
                Remove Photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Personal Identity */}
      <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md space-y-6">
        <h3 className="font-bold text-base text-foreground border-b border-border pb-3">
          Identity & Core Credentials
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Full Name</label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              required
              maxLength={120}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Professional Title</label>
            <input
              type="text"
              value={profile.title}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Contact Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Brand Statement</label>
            <input
              type="text"
              value={profile.brand_statement}
              onChange={(e) => setProfile({ ...profile, brand_statement: e.target.value })}
              required
              placeholder="e.g. Discipline Beyond Code"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Hero Badge Text</label>
            <input
              type="text"
              value={profile.hero_badge}
              onChange={(e) => setProfile({ ...profile, hero_badge: e.target.value })}
              required
              placeholder="e.g. Available for Opportunities"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground">Availability Status</label>
            <select
              value={profile.availability_status}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  availability_status: e.target.value as Profile["availability_status"],
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
            >
              <option value="available">Available</option>
              <option value="open">Open to Discussions</option>
              <option value="busy">Currently Busy</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground">Short Introduction (Hero)</label>
          <input
            type="text"
            value={profile.short_intro}
            onChange={(e) => setProfile({ ...profile, short_intro: e.target.value })}
            required
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground">Full Biography (About Me Page)</label>
          <textarea
            rows={5}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            required
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] text-xs text-foreground"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover shadow-lg transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Profile Changes</span>
        </button>
      </div>
    </form>
  );
}
