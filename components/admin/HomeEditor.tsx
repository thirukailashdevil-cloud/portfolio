"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { saveHomePageAction, type HomePagePayload } from "@/lib/actions/home";
import { uploadFileWithProgress } from "@/lib/storage/upload";
import { LogoEditorCard } from "./LogoEditorCard";
import { AnimatedFeedback, UploadProgressBar } from "./AdminFeedback";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import {
  Save,
  Loader2,
  Camera,
  Trash2,
  Eye,
  EyeOff,
  Edit3,
  Plus,
  X,
  RotateCcw,
  MapPin,
  Briefcase,
  Mail,
} from "lucide-react";

export function HomeEditor({ initialData }: { initialData: HomePagePayload }) {
  const [saved, setSaved] = useState<HomePagePayload>(initialData);
  const [form, setForm] = useState<HomePagePayload>(initialData);
  const [newTag, setNewTag] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function handleCancel() {
    setForm(saved);
    setFeedback({ type: "success", text: "Unsaved Home edits discarded." });
  }

  function addTag() {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (form.hero_tags.includes(trimmed)) {
      setNewTag("");
      return;
    }
    setForm((prev) => ({ ...prev, hero_tags: [...prev.hero_tags, trimmed] }));
    setNewTag("");
  }

  async function handlePortraitUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
        setForm((prev) => ({ ...prev, avatar_url: res.data.publicUrl }));
        setFeedback({
          type: "success",
          text: "Hero portrait uploaded. Click Save Home Page to publish it.",
        });
      } else {
        setFeedback({
          type: "error",
          text: res.success ? "Failed to resolve image URL." : res.error,
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Portrait upload failed. Existing edits were preserved." });
    } finally {
      setTimeout(() => setUploadProgress(null), 500);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await saveHomePageAction(form);
      if (res.success && res.data) {
        setSaved(res.data);
        setForm(res.data);
        setFeedback({
          type: "success",
          text: res.message || "Home page saved and synced to the public portfolio.",
        });
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save Home page." });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error saving Home page." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Dedicated Website Logo Editor for the Public Header/Brand */}
      <LogoEditorCard />

      {/* Mode Switcher + Visibility & Order Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl elevated-card">
        <div className="flex items-center gap-1.5 bg-background-alt p-1 rounded-xl border border-border self-start">
          {(
            [
              { key: "edit", label: "Edit Home Hero", icon: Edit3 },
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
                    layoutId="home-mode-pill"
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
            <label htmlFor="hero-order" className="font-mono text-muted">
              Order:
            </label>
            <input
              id="hero-order"
              type="number"
              min={0}
              max={99}
              value={form.display_order}
              onChange={(e) =>
                setForm({
                  ...form,
                  display_order: Math.max(0, parseInt(e.target.value, 10) || 1),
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
            key="home-preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.out }}
            className="rounded-3xl border border-[#00E5FF]/30 bg-black p-6 sm:p-10 text-white"
          >
            <div className="mb-6 pb-3 border-b border-white/10 text-xs font-mono text-[#00E5FF]">
              Public Hero Preview — Unsaved Changes Included
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-4">
                <div>
                  <p className="text-2xl font-light text-white">{form.greeting}</p>
                  <h3 className="text-3xl sm:text-4xl font-black text-brand-gradient uppercase">
                    {form.title}
                  </h3>
                </div>
                <p className="text-sm font-semibold text-white">
                  {form.highlighted_phrase}{" "}
                  <span className="inline-block w-[2px] h-3.5 bg-[#00E5FF] align-middle caret-blink" />
                </p>
                <p className="text-xs text-[#8B949E] leading-relaxed">{form.subtitle}</p>
                <div className="flex flex-wrap gap-2">
                  {form.hero_tags.map((tag, i) => (
                    <span
                      key={`${tag}-${i}`}
                      className="px-3 py-1 rounded-full text-[11px] bg-[#0B0F17] border border-white/15 text-white/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-[#0B0F17] border border-white/10 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[#8B949E] block">
                      <MapPin className="w-3 h-3 text-rose-400" /> Location
                    </span>
                    <span className="font-semibold block truncate mt-0.5">{form.location}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0F17] border border-white/10 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[#8B949E] block">
                      <Briefcase className="w-3 h-3 text-[#00E5FF]" /> Expertise
                    </span>
                    <span className="font-semibold block truncate mt-0.5">{form.expertise_label}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0F17] border border-white/10 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[#8B949E] block">
                      <Mail className="w-3 h-3 text-[#8B5CF6]" /> Contact
                    </span>
                    <span className="font-semibold block truncate mt-0.5">{form.email}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
                  {form.avatar_url ? (
                    <div className="relative w-full h-full portrait-fade-mask overflow-hidden">
                      <Image
                        src={form.avatar_url}
                        alt={form.title}
                        fill
                        className="object-cover grayscale contrast-110"
                        sizes="256px"
                      />
                    </div>
                  ) : (
                    <div className="w-48 h-48 rounded-full border border-white/15 bg-[#0B0F17] flex items-center justify-center font-mono font-black text-5xl text-brand-gradient">
                      RT
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="home-editor-form"
            onSubmit={handleSave}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="space-y-6"
          >
            {/* 1. Hero Portrait Upload */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <div className="border-b border-border pb-3">
                <h3 className="font-bold text-base text-foreground">Hero Portrait Image</h3>
                <p className="text-xs text-muted">
                  Displayed on the right side of the public Home page with a seamless monochrome fade into the background. Independent from About Me&apos;s portrait if you upload a separate one in About Me.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-[#00E5FF]/30 bg-black flex items-center justify-center shrink-0">
                  {form.avatar_url ? (
                    <Image
                      src={form.avatar_url}
                      alt="Hero portrait"
                      fill
                      className="object-cover grayscale contrast-110"
                      sizes="112px"
                    />
                  ) : (
                    <span className="font-mono font-black text-2xl text-brand-gradient">RT</span>
                  )}
                </div>
                <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
                  <p className="text-xs text-muted">
                    Recommended: vertical or square portrait photo (JPEG, PNG, or WebP, max 10 MB).
                  </p>
                  <UploadProgressBar progress={uploadProgress} label="Uploading portrait..." />
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 text-xs font-semibold text-foreground cursor-pointer">
                      <Camera className="w-4 h-4 text-[#00E5FF]" />
                      <span>{uploadProgress !== null ? "Uploading..." : "Upload Hero Portrait"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePortraitUpload}
                        disabled={uploadProgress !== null}
                        className="hidden"
                      />
                    </label>
                    {form.avatar_url && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, avatar_url: null }))}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Hero Headline & Intro */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <h3 className="font-bold text-base text-foreground border-b border-border pb-3">
                Hero Headline &amp; Intro Copy
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Greeting Line</label>
                  <input
                    type="text"
                    value={form.greeting}
                    onChange={(e) => setForm({ ...form, greeting: e.target.value })}
                    placeholder="Hi! I'm"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Main Gradient Name / Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">Role Subtitle (with blinking cursor) *</label>
                  <input
                    type="text"
                    required
                    value={form.highlighted_phrase}
                    onChange={(e) => setForm({ ...form, highlighted_phrase: e.target.value })}
                    placeholder="Full-Stack Developer | BCA Student | Martial Artist"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">Hero Introduction Paragraph *</label>
                  <textarea
                    rows={3}
                    required
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Availability Badge</label>
                  <input
                    type="text"
                    value={form.hero_badge}
                    onChange={(e) => setForm({ ...form, hero_badge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Eyebrow / Motto</label>
                  <input
                    type="text"
                    value={form.eyebrow}
                    onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
              </div>
            </div>

            {/* 3. Hero Pill Chips */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <div className="border-b border-border pb-3">
                <h3 className="font-bold text-base text-foreground">Hero Role &amp; Skill Pills</h3>
                <p className="text-xs text-muted">
                  The rounded chips shown directly beneath the Hero introduction.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g. Full-Stack Developer"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0066FF] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Pill</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.hero_tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background-alt border border-border text-xs text-foreground"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          hero_tags: prev.hero_tags.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <X className="w-3 h-3 text-muted hover:text-rose-400" />
                    </button>
                  </span>
                ))}
                {form.hero_tags.length === 0 && (
                  <p className="text-xs text-muted">No hero pills added yet — falls back to About Me expertise tags.</p>
                )}
              </div>
            </div>

            {/* 4. Three Info Cards & Social Row Labels */}
            <div className="p-6 rounded-2xl elevated-card space-y-4">
              <h3 className="font-bold text-base text-foreground border-b border-border pb-3">
                Hero Info Cards &amp; Icon Row Labels
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Location Card *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Expertise Card</label>
                  <input
                    type="text"
                    value={form.expertise_label}
                    onChange={(e) => setForm({ ...form, expertise_label: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Contact Email Card *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Social Row Heading</label>
                  <input
                    type="text"
                    value={form.connect_label}
                    onChange={(e) => setForm({ ...form, connect_label: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Quick Work Row Heading</label>
                  <input
                    type="text"
                    value={form.doing_label}
                    onChange={(e) => setForm({ ...form, doing_label: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted hover:text-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={saving || uploadProgress !== null}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-electric font-bold text-xs disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Home Page</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
