"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { Profile, Education } from "@/lib/db/types";
import type { AboutContentConfig, AboutPillar } from "@/lib/branding";
import { saveAboutPageAction } from "@/lib/actions/about";
import { uploadFileWithProgress } from "@/lib/storage/upload";
import { AboutView } from "@/components/public/AboutView";
import { AnimatedFeedback, UploadProgressBar } from "./AdminFeedback";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import {
  Save,
  Loader2,
  Camera,
  Trash2,
  Eye,
  Edit3,
  Plus,
  X,
  RotateCcw,
  EyeOff,
} from "lucide-react";

const PILLAR_ICON_OPTIONS: Array<{ value: AboutPillar["icon"]; label: string }> = [
  { value: "code", label: "Code" },
  { value: "flame", label: "Discipline" },
  { value: "target", label: "Focus / Growth" },
  { value: "shield", label: "Security / Shield" },
  { value: "sparkles", label: "Innovation" },
  { value: "layers", label: "Architecture" },
];

export function AboutManager({
  initialProfile,
  initialAbout,
  educationList,
}: {
  initialProfile: Profile;
  initialAbout: AboutContentConfig;
  educationList: Education[];
}) {
  const [savedProfile, setSavedProfile] = useState<Profile>(initialProfile);
  const [savedAbout, setSavedAbout] = useState<AboutContentConfig>(initialAbout);

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [about, setAbout] = useState<AboutContentConfig>(initialAbout);

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newInterest, setNewInterest] = useState("");
  const [newExpertise, setNewExpertise] = useState("");

  function handleCancel() {
    setProfile(savedProfile);
    setAbout(savedAbout);
    setFeedback({ type: "success", text: "Unsaved edits discarded and restored to last saved state." });
  }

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
          text: "Profile image uploaded. Click Save Changes to publish it publicly.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.success ? "Failed to resolve uploaded image URL." : res.error,
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Image upload failed. Your existing form edits were preserved.",
      });
    } finally {
      setTimeout(() => setUploadProgress(null), 500);
    }
  }

  function addTag(
    field: "interests" | "expertise_tags",
    raw: string,
    clear: (v: string) => void
  ) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (about[field].includes(trimmed)) {
      clear("");
      return;
    }
    setAbout((prev) => ({ ...prev, [field]: [...prev[field], trimmed] }));
    clear("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await saveAboutPageAction({ profile, about });
      if (res.success && res.data) {
        setSavedProfile(res.data.profile);
        setSavedAbout(res.data.about);
        setProfile(res.data.profile);
        setAbout(res.data.about);
        setFeedback({
          type: "success",
          text: res.message || "About Me page saved and persisted to Supabase.",
        });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save About Me content." });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error saving About Me content." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Top Mode Switcher & Visibility Quick Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl elevated-card">
        <div className="flex items-center gap-1.5 bg-background-alt p-1 rounded-xl border border-border self-start">
          {(
            [
              { key: "edit", label: "Edit Content", icon: Edit3 },
              { key: "preview", label: "Live Preview", icon: Eye },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMode(tab.key)}
                className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  active ? "text-white" : "text-muted hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="about-mode-pill"
                    transition={MOTION_SPRING.indicator}
                    className="absolute inset-0 rounded-lg bg-[#0066FF] -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={about.is_visible}
              onChange={(e) => setAbout({ ...about, is_visible: e.target.checked })}
              className="rounded border-border text-[#0066FF] focus:ring-[#00E5FF]"
            />
            <span className="inline-flex items-center gap-1.5">
              {about.is_visible ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#00E5FF]" />
                  Visible Publicly
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                  Hidden Publicly
                </>
              )}
            </span>
          </label>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="about-order" className="font-mono text-muted">
              Order:
            </label>
            <input
              id="about-order"
              type="number"
              min={0}
              max={99}
              value={about.display_order}
              onChange={(e) =>
                setAbout({
                  ...about,
                  display_order: Math.max(0, parseInt(e.target.value, 10) || 0),
                })
              }
              className="w-16 px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs font-mono text-foreground"
            />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === "preview" ? (
          <motion.div
            key="about-preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.out }}
            className="rounded-3xl border border-[#00E5FF]/30 bg-black p-6 sm:p-10 shadow-[0_24px_80px_-24px_rgba(0,102,255,0.35)]"
          >
            <div className="mb-6 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#00E5FF]">
              <span>Public Portfolio Preview — Unsaved Draft Included</span>
              <span className="text-muted">
                Visibility: {about.is_visible ? "Published" : "Hidden"}
              </span>
            </div>
            <AboutView
              profile={profile}
              about={about}
              educationList={educationList}
              previewMode={true}
            />
          </motion.div>
        ) : (
          <motion.form
            key="about-editor"
            onSubmit={handleSave}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="space-y-6 max-w-5xl"
          >
            {/* 1. Profile Image & Identity */}
            <div className="p-6 rounded-2xl elevated-card space-y-6">
              <h3 className="font-bold text-base text-foreground border-b border-border pb-3">
                Profile Portrait & Core Identity
              </h3>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#00E5FF]/30 bg-black flex items-center justify-center shrink-0">
                  {profile.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={profile.full_name || "Profile"}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : (
                    <span className="font-mono font-black text-2xl">
                      <span className="text-white">R</span>
                      <span className="text-[#00E5FF]">T</span>
                    </span>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
                  <p className="text-xs text-muted">
                    Upload a JPEG, PNG, or WebP portrait (max 10 MB). Failed uploads preserve your form edits and existing image.
                  </p>
                  <UploadProgressBar progress={uploadProgress} label="Uploading portrait..." />
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 text-xs font-semibold text-foreground cursor-pointer transition-colors">
                      <Camera className="w-4 h-4 text-[#00E5FF]" />
                      <span>{uploadProgress !== null ? "Uploading..." : "Upload Photo"}</span>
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
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Display Name *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Professional Headline *</label>
                  <input
                    type="text"
                    required
                    value={profile.title}
                    onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Brand Statement / Motto</label>
                  <input
                    type="text"
                    value={profile.brand_statement}
                    onChange={(e) => setProfile({ ...profile, brand_statement: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Contact Email *</label>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Location *</label>
                  <input
                    type="text"
                    required
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Location Note</label>
                  <input
                    type="text"
                    value={about.location_note}
                    onChange={(e) => setAbout({ ...about, location_note: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Headings & Biography */}
            <div className="p-6 rounded-2xl elevated-card space-y-5">
              <h3 className="font-bold text-base text-foreground border-b border-border pb-3">
                Introduction & Biography
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Section Headline *</label>
                  <input
                    type="text"
                    required
                    value={about.headline}
                    onChange={(e) => setAbout({ ...about, headline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Narrative Heading *</label>
                  <input
                    type="text"
                    required
                    value={about.narrative_heading}
                    onChange={(e) => setAbout({ ...about, narrative_heading: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">About Subtitle</label>
                <input
                  type="text"
                  value={about.subtitle}
                  onChange={(e) => setAbout({ ...about, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Short Introduction *</label>
                <input
                  type="text"
                  required
                  value={profile.short_intro}
                  onChange={(e) => setProfile({ ...profile, short_intro: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Full Biography (Lead Paragraph) *</label>
                <textarea
                  rows={4}
                  required
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    Additional Story Paragraphs
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setAbout((prev) => ({
                        ...prev,
                        secondary_paragraphs: [...prev.secondary_paragraphs, ""],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#00E5FF] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Paragraph
                  </button>
                </div>

                {about.secondary_paragraphs.map((para, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <textarea
                      rows={3}
                      value={para}
                      onChange={(e) => {
                        const copy = [...about.secondary_paragraphs];
                        copy[idx] = e.target.value;
                        setAbout({ ...about, secondary_paragraphs: copy });
                      }}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#00E5FF]"
                    />
                    <button
                      type="button"
                      aria-label="Remove paragraph"
                      onClick={() =>
                        setAbout((prev) => ({
                          ...prev,
                          secondary_paragraphs: prev.secondary_paragraphs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-2 rounded-lg border border-border text-muted hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Interests & Expertise Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl elevated-card space-y-4">
                <h3 className="font-bold text-sm text-foreground">Professional Interests</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag("interests", newInterest, setNewInterest);
                      }
                    }}
                    placeholder="Add an interest..."
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => addTag("interests", newInterest, setNewInterest)}
                    className="px-3 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {about.interests.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 text-xs"
                    >
                      {tag}
                      <button
                        type="button"
                        aria-label={`Remove ${tag}`}
                        onClick={() =>
                          setAbout((prev) => ({
                            ...prev,
                            interests: prev.interests.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <X className="w-3 h-3 hover:text-white" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl elevated-card space-y-4">
                <h3 className="font-bold text-sm text-foreground">Expertise Displayed in About Me</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExpertise}
                    onChange={(e) => setNewExpertise(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag("expertise_tags", newExpertise, setNewExpertise);
                      }
                    }}
                    placeholder="Add skill/expertise..."
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => addTag("expertise_tags", newExpertise, setNewExpertise)}
                    className="px-3 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {about.expertise_tags.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-background-alt text-foreground border border-border text-xs font-mono"
                    >
                      {tag}
                      <button
                        type="button"
                        aria-label={`Remove ${tag}`}
                        onClick={() =>
                          setAbout((prev) => ({
                            ...prev,
                            expertise_tags: prev.expertise_tags.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <X className="w-3 h-3 hover:text-rose-400" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Personal Highlights */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-bold text-base text-foreground">Personal Highlights</h3>
                <button
                  type="button"
                  onClick={() =>
                    setAbout((prev) => ({
                      ...prev,
                      highlights: [
                        ...prev.highlights,
                        { id: `h-${Date.now()}`, label: "", detail: "" },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#00E5FF] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Highlight
                </button>
              </div>
              <div className="space-y-3">
                {about.highlights.map((h, idx) => (
                  <div key={h.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Highlight title (e.g. 1st Dan Black Belt)"
                      value={h.label}
                      onChange={(e) => {
                        const copy = [...about.highlights];
                        copy[idx] = { ...h, label: e.target.value };
                        setAbout({ ...about, highlights: copy });
                      }}
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                    />
                    <input
                      type="text"
                      placeholder="Detail (e.g. Shorin-Ryu Karate)"
                      value={h.detail}
                      onChange={(e) => {
                        const copy = [...about.highlights];
                        copy[idx] = { ...h, detail: e.target.value };
                        setAbout({ ...about, highlights: copy });
                      }}
                      className="sm:col-span-6 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                    />
                    <button
                      type="button"
                      aria-label="Remove highlight"
                      onClick={() =>
                        setAbout((prev) => ({
                          ...prev,
                          highlights: prev.highlights.filter((_, i) => i !== idx),
                        }))
                      }
                      className="sm:col-span-1 p-2 rounded-lg border border-border text-muted hover:text-rose-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Key Strengths / Pillars */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-bold text-base text-foreground">Key Strengths / Pillars</h3>
                <button
                  type="button"
                  onClick={() =>
                    setAbout((prev) => ({
                      ...prev,
                      pillars: [
                        ...prev.pillars,
                        {
                          id: `p-${Date.now()}`,
                          title: "",
                          description: "",
                          icon: "code",
                          order: prev.pillars.length + 1,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#00E5FF] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Strength
                </button>
              </div>
              <div className="space-y-4">
                {about.pillars.map((pillar, idx) => (
                  <div
                    key={pillar.id}
                    className="p-4 rounded-xl border border-border bg-background-alt space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <input
                        type="text"
                        placeholder="Title"
                        value={pillar.title}
                        onChange={(e) => {
                          const copy = [...about.pillars];
                          copy[idx] = { ...pillar, title: e.target.value };
                          setAbout({ ...about, pillars: copy });
                        }}
                        className="sm:col-span-5 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                      />
                      <select
                        value={pillar.icon}
                        onChange={(e) => {
                          const copy = [...about.pillars];
                          copy[idx] = {
                            ...pillar,
                            icon: e.target.value as AboutPillar["icon"],
                          };
                          setAbout({ ...about, pillars: copy });
                        }}
                        className="sm:col-span-4 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                      >
                        {PILLAR_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={pillar.order}
                        onChange={(e) => {
                          const copy = [...about.pillars];
                          copy[idx] = {
                            ...pillar,
                            order: parseInt(e.target.value, 10) || idx + 1,
                          };
                          setAbout({ ...about, pillars: copy });
                        }}
                        aria-label="Strength display order"
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono text-foreground"
                      />
                      <button
                        type="button"
                        aria-label="Remove strength"
                        onClick={() =>
                          setAbout((prev) => ({
                            ...prev,
                            pillars: prev.pillars.filter((_, i) => i !== idx),
                          }))
                        }
                        className="sm:col-span-1 p-2 rounded-lg border border-border text-muted hover:text-rose-400 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Short description..."
                      value={pillar.description}
                      onChange={(e) => {
                        const copy = [...about.pillars];
                        copy[idx] = { ...pillar, description: e.target.value };
                        setAbout({ ...about, pillars: copy });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 6. Bottom CTA */}
            <div className="p-6 rounded-2xl elevated-card grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">CTA Heading</label>
                <input
                  type="text"
                  value={about.cta_title}
                  onChange={(e) => setAbout({ ...about, cta_title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">CTA Subtitle</label>
                <input
                  type="text"
                  value={about.cta_subtitle}
                  onChange={(e) => setAbout({ ...about, cta_subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            {/* Sticky Save / Cancel Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={saving || uploadProgress !== null}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-electric font-bold text-xs disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
