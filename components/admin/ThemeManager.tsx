"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  THEME_PRESETS,
  DEFAULT_THEME_CONFIG,
  isValidHexColor,
  getContrastRatio,
  ensureReadableTextColor,
  pickReadableOnColor,
  type ThemePaletteConfig,
} from "@/lib/theme";
import { saveThemeSettingsAction } from "@/lib/actions/theme";
import { useThemeConfig } from "@/components/theme/ThemeConfigProvider";
import { AnimatedFeedback } from "./AdminFeedback";
import {
  Palette,
  Save,
  Loader2,
  RotateCcw,
  Check,
  Sun,
  Moon,
  ShieldCheck,
  AlertTriangle,
  Wand2,
  ExternalLink,
} from "lucide-react";

type ColorField = {
  key: keyof Pick<
    ThemePaletteConfig,
    | "primary"
    | "accent"
    | "secondary"
    | "dark_bg"
    | "dark_surface"
    | "dark_text"
    | "dark_muted"
    | "light_bg"
    | "light_surface"
    | "light_text"
    | "light_muted"
  >;
  label: string;
  hint: string;
};

const BRAND_FIELDS: ColorField[] = [
  { key: "primary", label: "Primary Button & Brand", hint: "Main CTAs, active nav, buttons" },
  { key: "accent", label: "Accent Highlight", hint: "Project tags, highlights, Live pills" },
  { key: "secondary", label: "Secondary / Gradient End", hint: "Gradient headings, icons, bars" },
];

const DARK_FIELDS: ColorField[] = [
  { key: "dark_bg", label: "Page Background", hint: "Outer canvas in Dark mode" },
  { key: "dark_surface", label: "Card Surface", hint: "Projects, About, Form cards" },
  { key: "dark_text", label: "Main Heading & Text", hint: "High-contrast body & titles" },
  { key: "dark_muted", label: "Secondary / Muted Text", hint: "Descriptions, dates, labels" },
];

const LIGHT_FIELDS: ColorField[] = [
  { key: "light_bg", label: "Page Background", hint: "Outer canvas in Light mode" },
  { key: "light_surface", label: "Card Surface", hint: "Projects, About, Form cards" },
  { key: "light_text", label: "Main Heading & Text", hint: "High-contrast body & titles" },
  { key: "light_muted", label: "Secondary / Muted Text", hint: "Descriptions, dates, labels" },
];

function ColorControlRow({
  field,
  value,
  onChange,
}: {
  field: ColorField;
  value: string;
  onChange: (next: string) => void;
}) {
  const valid = isValidHexColor(value);

  return (
    <div className="p-3 rounded-xl border border-border bg-background-alt/60 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <span className="text-xs font-semibold text-foreground block truncate">
          {field.label}
        </span>
        <span className="text-[11px] text-muted block truncate">{field.hint}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <input
          type="color"
          aria-label={`${field.label} color picker`}
          value={valid ? value : "#0066FF"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-9 h-9 rounded-lg border border-border bg-transparent cursor-pointer p-0.5"
        />
        <input
          type="text"
          aria-label={`${field.label} hex code`}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          maxLength={7}
          className={`w-24 px-2.5 py-1.5 rounded-lg border text-xs font-mono bg-background text-foreground ${
            valid ? "border-border" : "border-rose-500 text-rose-400"
          }`}
        />
      </div>
    </div>
  );
}

function ContrastBadge({ label, ratio }: { label: string; ratio: number }) {
  const passAA = ratio >= 4.5;
  const passLarge = ratio >= 3.0;
  return (
    <div
      className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
        passAA
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : passLarge
          ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
          : "border-rose-500/30 bg-rose-500/10 text-rose-400"
      }`}
    >
      <span className="inline-flex items-center gap-1.5 truncate text-foreground">
        {passAA ? (
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        ) : (
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span className="font-mono font-bold shrink-0">
        {ratio.toFixed(1)}:1 {passAA ? "AA" : passLarge ? "AA-Lg" : "Low"}
      </span>
    </div>
  );
}

export function ThemeManager({
  initialConfig,
}: {
  initialConfig: ThemePaletteConfig;
}) {
  const router = useRouter();
  const { setThemeConfig } = useThemeConfig();
  const [saved, setSaved] = useState<ThemePaletteConfig>(initialConfig);
  const [form, setForm] = useState<ThemePaletteConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function applyPreset(presetId: string) {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      preset_id: preset.id,
      ...preset.palette,
    }));
    setFeedback(null);
  }

  function updateField(key: ColorField["key"], val: string) {
    setForm((prev) => ({
      ...prev,
      preset_id: "custom",
      [key]: val,
    }));
  }

  function autoFixContrast() {
    setForm((prev) => ({
      ...prev,
      dark_text: ensureReadableTextColor(prev.dark_text, prev.dark_bg, 7),
      dark_muted: ensureReadableTextColor(prev.dark_muted, prev.dark_bg, 4.5),
      light_text: ensureReadableTextColor(prev.light_text, prev.light_bg, 7),
      light_muted: ensureReadableTextColor(prev.light_muted, prev.light_bg, 4.5),
    }));
    setFeedback({
      type: "success",
      text: "Adjusted text & muted colors automatically for crisp WCAG AA readability in both modes.",
    });
  }

  function handleResetDefault() {
    setForm(DEFAULT_THEME_CONFIG);
    setFeedback({
      type: "success",
      text: "Loaded Cyber Cyan defaults. Click Save & Publish Theme to apply publicly.",
    });
  }

  function handleCancel() {
    setForm(saved);
    setFeedback({ type: "success", text: "Unsaved theme changes discarded." });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await saveThemeSettingsAction(form);
      if (res.success && res.data) {
        setSaved(res.data);
        setForm(res.data);
        setThemeConfig(res.data);
        setFeedback({
          type: "success",
          text: res.message || "Theme saved and published to the public portfolio!",
        });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.error || "Failed to save theme." });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error saving theme colors." });
    } finally {
      setSaving(false);
    }
  }

  const primaryFg = isValidHexColor(form.primary) ? pickReadableOnColor(form.primary) : "#FFFFFF";
  const accentFg = isValidHexColor(form.accent) ? pickReadableOnColor(form.accent) : "#000000";
  const darkAccentText =
    isValidHexColor(form.accent) && isValidHexColor(form.dark_bg)
      ? ensureReadableTextColor(form.accent, form.dark_bg, 4.5)
      : form.accent;
  const lightAccentText =
    isValidHexColor(form.accent) && isValidHexColor(form.light_bg)
      ? ensureReadableTextColor(form.accent, form.light_bg, 4.5)
      : form.accent;

  const ratios =
    isValidHexColor(form.dark_bg) &&
    isValidHexColor(form.dark_text) &&
    isValidHexColor(form.dark_muted) &&
    isValidHexColor(form.light_bg) &&
    isValidHexColor(form.light_text) &&
    isValidHexColor(form.light_muted) &&
    isValidHexColor(form.primary) &&
    isValidHexColor(form.accent)
      ? [
          { label: "Dark Text / BG", ratio: getContrastRatio(form.dark_text, form.dark_bg) },
          { label: "Dark Muted / BG", ratio: getContrastRatio(form.dark_muted, form.dark_bg) },
          { label: "Light Text / BG", ratio: getContrastRatio(form.light_text, form.light_bg) },
          { label: "Light Muted / BG", ratio: getContrastRatio(form.light_muted, form.light_bg) },
          { label: "Primary Button Text", ratio: getContrastRatio(primaryFg, form.primary) },
          { label: "Accent Pill Text", ratio: getContrastRatio(accentFg, form.accent) },
        ]
      : [];

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-6xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* 1. One-Click Theme Presets */}
      <div className="p-6 rounded-2xl elevated-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h3 className="font-bold text-base text-foreground flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--accent-text)]" />
              <span>One-Click Color Theme Presets</span>
            </h3>
            <p className="text-xs text-muted">
              Choose any preset below or customize individual Dark and Light mode colors right underneath. Text, cards, and projects automatically stay readable.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full border border-border bg-background-alt text-foreground">
            Active: {THEME_PRESETS.find((p) => p.id === form.preset_id)?.name || "Custom Palette"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const active = form.preset_id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all space-y-3 hover:-translate-y-0.5 ${
                  active
                    ? "border-[var(--accent)] ring-1 ring-[var(--accent)] bg-background-alt"
                    : "border-border bg-card hover:border-foreground/30"
                }`}
              >
                {/* Swatch Strip */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center -space-x-1.5">
                    {[preset.palette.primary, preset.palette.accent, preset.palette.secondary].map((hex) => (
                      <span
                        key={hex}
                        style={{ backgroundColor: hex }}
                        className="w-6 h-6 rounded-full border-2 border-card shadow-sm"
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <span
                      style={{ backgroundColor: preset.palette.dark_bg }}
                      className="w-4 h-4 rounded-sm border border-border"
                      title="Dark Background"
                    />
                    <span
                      style={{ backgroundColor: preset.palette.light_bg }}
                      className="w-4 h-4 rounded-sm border border-border"
                      title="Light Background"
                    />
                    {active && <Check className="w-4 h-4 text-[var(--accent-text)] ml-1" />}
                  </div>
                </div>

                <div>
                  <span className="font-bold text-xs text-foreground block">{preset.name}</span>
                  <span className="text-[11px] text-muted line-clamp-2 leading-snug mt-0.5 block">
                    {preset.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Default Mode & Toggle Behavior */}
      <div className="p-6 rounded-2xl elevated-card flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <h3 className="font-bold text-sm text-foreground">Default Visitor Mode</h3>
          <div className="flex items-center gap-2">
            {(
              [
                { value: "dark", label: "Dark Mode Default", Icon: Moon },
                { value: "light", label: "Light Mode Default", Icon: Sun },
              ] as const
            ).map(({ value, label, Icon }) => {
              const active = form.default_theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, default_theme: value }))}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
                      : "border-border bg-background-alt text-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.allow_theme_switch}
            onChange={(e) => setForm((prev) => ({ ...prev, allow_theme_switch: e.target.checked }))}
            className="rounded border-border text-[var(--primary)]"
          />
          <span>Allow visitors to switch between Dark &amp; Light mode</span>
        </label>
      </div>

      {/* 3. Side-by-Side Live Preview (Dark AND Light simultaneously!) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base text-foreground">
            Live Dual-Mode Visibility Preview (Dark &amp; Light)
          </h3>
          <button
            type="button"
            onClick={autoFixContrast}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:border-[var(--accent)]"
          >
            <Wand2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>Auto-Fix Contrast</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Dark Mode Preview */}
          <div
            style={{ backgroundColor: form.dark_bg, color: form.dark_text }}
            className="p-6 rounded-3xl border border-white/15 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono opacity-80">
                <Moon className="w-3.5 h-3.5" /> DARK MODE PREVIEW
              </span>
              <span
                style={{ backgroundColor: form.primary, color: primaryFg }}
                className="px-3 py-1 rounded-full text-[10px] font-bold"
              >
                Get in Touch
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs opacity-80">Hi! I&apos;m</p>
              <h4
                style={{
                  background: `linear-gradient(90deg, ${form.accent}, ${form.primary}, ${form.secondary})`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
                className="text-2xl font-black uppercase tracking-tight"
              >
                R.N. THIRUKAILASH
              </h4>
              <p style={{ color: form.dark_muted }} className="text-xs">
                Full-Stack Developer | BCA Student | Martial Artist
              </p>
            </div>

            {/* Sample Project Card in Dark */}
            <div
              style={{ backgroundColor: form.dark_surface }}
              className="p-4 rounded-2xl border border-white/10 space-y-3"
            >
              <div className="space-y-1">
                <h5 style={{ color: form.dark_text }} className="font-bold text-sm">
                  Route NH — Navigation Platform
                </h5>
                <p style={{ color: form.dark_muted }} className="text-xs leading-relaxed">
                  Project title, description, tags, and action buttons stay crisp and visible on Dark surfaces.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <span
                    style={{
                      color: darkAccentText,
                      borderColor: `${form.accent}55`,
                      backgroundColor: `${form.accent}18`,
                    }}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium border"
                  >
                    Next.js
                  </span>
                  <span
                    style={{
                      color: darkAccentText,
                      borderColor: `${form.accent}55`,
                      backgroundColor: `${form.accent}18`,
                    }}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium border"
                  >
                    Supabase
                  </span>
                </div>
                <span
                  style={{ backgroundColor: form.accent, color: accentFg }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold"
                >
                  <ExternalLink className="w-3 h-3" /> Live
                </span>
              </div>
            </div>
          </div>

          {/* Light Mode Preview */}
          <div
            style={{ backgroundColor: form.light_bg, color: form.light_text }}
            className="p-6 rounded-3xl border border-slate-300/70 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono opacity-80">
                <Sun className="w-3.5 h-3.5" /> LIGHT MODE PREVIEW
              </span>
              <span
                style={{ backgroundColor: form.primary, color: primaryFg }}
                className="px-3 py-1 rounded-full text-[10px] font-bold"
              >
                Get in Touch
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs opacity-80">Hi! I&apos;m</p>
              <h4
                style={{
                  background: `linear-gradient(90deg, ${lightAccentText}, ${form.primary}, ${form.secondary})`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
                className="text-2xl font-black uppercase tracking-tight"
              >
                R.N. THIRUKAILASH
              </h4>
              <p style={{ color: form.light_muted }} className="text-xs">
                Full-Stack Developer | BCA Student | Martial Artist
              </p>
            </div>

            {/* Sample Project Card in Light */}
            <div
              style={{ backgroundColor: form.light_surface }}
              className="p-4 rounded-2xl border border-slate-300/70 space-y-3"
            >
              <div className="space-y-1">
                <h5 style={{ color: form.light_text }} className="font-bold text-sm">
                  Route NH — Navigation Platform
                </h5>
                <p style={{ color: form.light_muted }} className="text-xs leading-relaxed">
                  Project title, description, tags, and action buttons auto-adjust contrast for Light surfaces.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <span
                    style={{
                      color: lightAccentText,
                      borderColor: `${form.accent}70`,
                      backgroundColor: `${form.accent}20`,
                    }}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium border"
                  >
                    Next.js
                  </span>
                  <span
                    style={{
                      color: lightAccentText,
                      borderColor: `${form.accent}70`,
                      backgroundColor: `${form.accent}20`,
                    }}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium border"
                  >
                    Supabase
                  </span>
                </div>
                <span
                  style={{ backgroundColor: form.accent, color: accentFg }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold"
                >
                  <ExternalLink className="w-3 h-3" /> Live
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Contrast Readout */}
        {ratios.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {ratios.map((item) => (
              <ContrastBadge key={item.label} label={item.label} ratio={item.ratio} />
            ))}
          </div>
        )}
      </div>

      {/* 4. Custom Color Panel Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl elevated-card space-y-3">
          <h4 className="font-bold text-sm text-foreground border-b border-border pb-2">
            Brand Accent Colors
          </h4>
          {BRAND_FIELDS.map((field) => (
            <ColorControlRow
              key={field.key}
              field={field}
              value={form[field.key]}
              onChange={(val) => updateField(field.key, val)}
            />
          ))}
        </div>

        <div className="p-5 rounded-2xl elevated-card space-y-3">
          <h4 className="font-bold text-sm text-foreground border-b border-border pb-2 flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>Dark Mode Colors</span>
          </h4>
          {DARK_FIELDS.map((field) => (
            <ColorControlRow
              key={field.key}
              field={field}
              value={form[field.key]}
              onChange={(val) => updateField(field.key, val)}
            />
          ))}
        </div>

        <div className="p-5 rounded-2xl elevated-card space-y-3">
          <h4 className="font-bold text-sm text-foreground border-b border-border pb-2 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-[var(--primary-text)]" />
            <span>Light Mode Colors</span>
          </h4>
          {LIGHT_FIELDS.map((field) => (
            <ColorControlRow
              key={field.key}
              field={field}
              value={form[field.key]}
              onChange={(val) => updateField(field.key, val)}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
        <button
          type="button"
          onClick={handleResetDefault}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted hover:text-foreground"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Cyber Cyan</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-electric font-bold text-xs disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save &amp; Publish Theme</span>
          </button>
        </div>
      </div>
    </form>
  );
}
