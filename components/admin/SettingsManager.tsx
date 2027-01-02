"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { updateSiteSettingsAction } from "@/lib/actions/settings";
import { AnimatedFeedback } from "./AdminFeedback";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import {
  Loader2,
  Sliders,
  Globe,
  Layers,
  Sparkles,
} from "lucide-react";

const TABS = [
  { key: "branding", name: "Branding & Identity", icon: Sparkles },
  { key: "hero", name: "Hero Section", icon: Sliders },
  { key: "sections", name: "Page Sections", icon: Layers },
  { key: "seo", name: "SEO & Meta", icon: Globe },
] as const;

export function SettingsManager({ initialSettings }: { initialSettings: Record<string, any> }) {
  const [settings, setSettings] = useState<Record<string, any>>(initialSettings);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["key"]>("branding");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSave(tabKey: string) {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await updateSiteSettingsAction(tabKey, settings[tabKey] || {});
      if (res.success) {
        setFeedback({ type: "success", text: `Saved ${tabKey} settings to Supabase.` });
      } else {
        setFeedback({ type: "error", text: res.error || "Save failed." });
      }
    } catch {
      setFeedback({ type: "error", text: "Error saving settings." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Animated Tabs */}
      <div className="flex items-center gap-1.5 border-b border-border pb-3 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setFeedback(null);
              }}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? "text-primary-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-settings-tab"
                  transition={MOTION_SPRING.indicator}
                  className="absolute inset-0 rounded-xl bg-primary -z-10"
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="relative z-10">{tab.name}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "branding" && (
          <motion.div
            key="branding"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="p-6 rounded-2xl border border-border bg-card space-y-5"
          >
            <h3 className="font-bold text-base text-foreground">Branding Configuration</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <p className="text-[11px] font-mono text-muted">
                  To upload, replace, or remove the website logo image, open the dedicated{" "}
                  <a href="/admin/home" className="text-[var(--accent-text)] hover:underline font-semibold">
                    Home &amp; Logo Editor
                  </a>
                  . To customize color themes and Dark/Light palettes, open{" "}
                  <a href="/admin/theme" className="text-[var(--accent-text)] hover:underline font-semibold">
                    Theme &amp; Colors
                  </a>
                  .
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Site Name</label>
                <input
                  type="text"
                  value={settings.branding?.site_name || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, site_name: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Monogram Text</label>
                <input
                  type="text"
                  value={settings.branding?.logo_text || "RT"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, logo_text: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Tagline</label>
                <input
                  type="text"
                  value={settings.branding?.tagline || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, tagline: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Footer Attribution Credit</label>
                <input
                  type="text"
                  value={settings.branding?.footer_credit || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, footer_credit: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => handleSave("branding")}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Branding</span>
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "hero" && (
          <motion.div
            key="hero"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="p-6 rounded-2xl border border-border bg-card space-y-5"
          >
            <h3 className="font-bold text-base text-foreground">Hero Headline & CTAs</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Eyebrow Tag</label>
                <input
                  type="text"
                  value={settings.hero?.eyebrow || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, eyebrow: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Hero Title</label>
                <input
                  type="text"
                  value={settings.hero?.title || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Highlighted Role / Phrase</label>
                <input
                  type="text"
                  value={settings.hero?.highlighted_phrase || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, highlighted_phrase: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Subtitle / Pitch</label>
                <textarea
                  rows={3}
                  value={settings.hero?.subtitle || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Projects Button Label</label>
                <input
                  type="text"
                  value={settings.hero?.cta_projects_label || "View Projects"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, cta_projects_label: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Resume Button Label</label>
                <input
                  type="text"
                  value={settings.hero?.cta_resume_label || "Download Resume"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, cta_resume_label: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Contact Button Label</label>
                <input
                  type="text"
                  value={settings.hero?.cta_contact_label || "Get in Touch"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, cta_contact_label: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => handleSave("hero")}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Hero Settings</span>
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "sections" && (
          <motion.div
            key="sections"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="p-6 rounded-2xl border border-border bg-card space-y-5"
          >
            <h3 className="font-bold text-base text-foreground">Section Visibility, Headings & Order</h3>

            {Object.keys(settings.sections || {}).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(settings.sections || {})
                  .sort(([, a]: [string, any], [, b]: [string, any]) => (a?.order ?? 99) - (b?.order ?? 99))
                  .map(([secKey, secVal]: [string, any]) => (
                    <div
                      key={secKey}
                      className="p-4 rounded-xl border border-border bg-muted-background/30 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-background border border-border font-mono text-[10px] text-[#00E5FF]">
                            {secKey}
                          </span>
                          <span className="font-bold text-xs capitalize text-foreground">
                            {secVal.title || secKey}
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-1.5 text-[11px] font-mono text-muted">
                            <span>Order</span>
                            <input
                              type="number"
                              min={1}
                              max={99}
                              value={secVal.order ?? 1}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  sections: {
                                    ...settings.sections,
                                    [secKey]: {
                                      ...secVal,
                                      order: parseInt(e.target.value, 10) || 1,
                                    },
                                  },
                                })
                              }
                              className="w-16 px-2 py-1 rounded-lg border border-border bg-background text-xs text-foreground"
                            />
                          </label>

                          <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                            <input
                              type="checkbox"
                              checked={secVal.enabled ?? true}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  sections: {
                                    ...settings.sections,
                                    [secKey]: { ...secVal, enabled: e.target.checked },
                                  },
                                })
                              }
                              className="rounded border-border text-primary"
                            />
                            <span>Enabled</span>
                          </label>
                        </div>
                      </div>

                      {secKey !== "hero" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase text-muted">
                              Section Heading
                            </label>
                            <input
                              type="text"
                              value={secVal.title || ""}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  sections: {
                                    ...settings.sections,
                                    [secKey]: { ...secVal, title: e.target.value },
                                  },
                                })
                              }
                              className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono uppercase text-muted">
                              Subtitle
                            </label>
                            <input
                              type="text"
                              value={secVal.subtitle || ""}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  sections: {
                                    ...settings.sections,
                                    [secKey]: { ...secVal, subtitle: e.target.value },
                                  },
                                })
                              }
                              className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-muted py-6 text-center">
                No section settings found yet. Seed site_settings first via supabase/seed.sql.
              </p>
            )}

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => handleSave("sections")}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Sections</span>
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "seo" && (
          <motion.div
            key="seo"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
            className="p-6 rounded-2xl border border-border bg-card space-y-5"
          >
            <h3 className="font-bold text-base text-foreground">Search Engine Optimization (SEO)</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Meta Title</label>
                <input
                  type="text"
                  value={settings.seo?.meta_title || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, meta_title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Meta Description</label>
                <textarea
                  rows={3}
                  value={settings.seo?.meta_description || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, meta_description: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Meta Keywords</label>
                <input
                  type="text"
                  value={settings.seo?.keywords || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, keywords: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => handleSave("seo")}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save SEO Metadata</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
