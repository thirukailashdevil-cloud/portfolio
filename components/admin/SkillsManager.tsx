"use client";

import React, { useState } from "react";
import { Skill, SkillCategory } from "@/lib/db/types";
import {
  upsertSkillAction,
  deleteSkillAction,
  toggleSkillStatusAction,
} from "@/lib/actions/skills";
import { AnimatedFeedback, AnimatedModal } from "./AdminFeedback";
import {
  Plus,
  Trash2,
  Edit,
  Sparkles,
  Loader2,
  Eye,
  EyeOff,
  Code2,
} from "lucide-react";

export function SkillsManager({
  initialSkills,
  categories,
}: {
  initialSkills: Skill[];
  categories: SkillCategory[];
}) {
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [editingSkill, setEditingSkill] = useState<Partial<Skill> | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = skills.filter((s) => {
    if (activeCategory === "All") return true;
    return s.category_id === activeCategory || s.category_name === activeCategory;
  });

  async function handleToggleStatus(id: string, current: boolean) {
    setFeedback(null);
    const res = await toggleSkillStatusAction(id, !current);
    if (res.success) {
      setSkills((prev) =>
        prev.map((s) => (s.id === id ? { ...s, is_enabled: !current } : s))
      );
      setFeedback({
        type: "success",
        text: `Skill ${!current ? "enabled" : "hidden"} on public site.`,
      });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to update visibility." });
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete skill "${name}"?`)) return;

    setFeedback(null);
    const res = await deleteSkillAction(id);
    if (res.success) {
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setFeedback({ type: "success", text: "Skill removed." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete skill." });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSkill) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertSkillAction(editingSkill);
      if (res.success && res.data) {
        const saved = res.data;
        const cat = categories.find((c) => c.id === saved.category_id);
        const enriched = { ...saved, category_name: cat?.name || "General" };

        if (editingSkill.id) {
          setSkills((prev) => prev.map((s) => (s.id === enriched.id ? enriched : s)));
        } else {
          setSkills((prev) => [...prev, enriched]);
        }
        setEditingSkill(null);
        setFeedback({ type: "success", text: "Skill saved to Supabase." });
      } else {
        setModalError(res.error || "Save failed.");
      }
    } catch {
      setModalError("Error saving skill.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card/60 backdrop-blur-md">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
              activeCategory === "All"
                ? "bg-primary text-primary-foreground"
                : "text-muted hover:text-foreground hover:bg-muted-background"
            }`}
          >
            All Categories ({skills.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted hover:text-foreground hover:bg-muted-background"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={categories.length === 0}
          onClick={() => {
            setModalError(null);
            setEditingSkill({
              category_id: categories[0]?.id || "",
              name: "",
              icon: "Code2",
              is_featured: false,
              display_order: skills.length + 1,
              is_enabled: true,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shrink-0 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((skill) => (
            <div
              key={skill.id}
              className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                skill.is_enabled
                  ? "bg-card border-border hover:border-primary/40"
                  : "bg-muted-background/40 border-dashed border-border opacity-60"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-foreground truncate">{skill.name}</span>
                  {skill.is_featured && (
                    <span title="Featured" className="shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-muted font-mono block truncate">
                  {skill.category_name || "General"}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(skill.id, skill.is_enabled)}
                  className="p-1.5 rounded-lg border border-border text-muted hover:text-foreground"
                  title={skill.is_enabled ? "Hide skill" : "Show skill"}
                >
                  {skill.is_enabled ? (
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingSkill(skill);
                  }}
                  className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                  title="Edit Skill"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(skill.id, skill.name)}
                  className="p-1.5 rounded-lg border border-border text-muted hover:text-rose-500"
                  title="Delete Skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 rounded-2xl border border-dashed border-border text-center text-xs text-muted space-y-2">
          <Code2 className="w-8 h-8 mx-auto text-muted/50" />
          <p>
            {categories.length === 0
              ? "No skill categories found. Run supabase/seed.sql first."
              : "No skills recorded in this category yet."}
          </p>
        </div>
      )}

      <AnimatedModal
        open={Boolean(editingSkill)}
        onClose={() => setEditingSkill(null)}
        title={editingSkill?.id ? "Edit Skill" : "Add Technical Skill"}
        maxWidthClass="max-w-md"
      >
        {editingSkill && (
          <form onSubmit={handleSave} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Skill Name</label>
              <input
                type="text"
                required
                value={editingSkill.name || ""}
                onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                placeholder="e.g. Next.js App Router"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Category</label>
              <select
                value={editingSkill.category_id || categories[0]?.id || ""}
                onChange={(e) => setEditingSkill({ ...editingSkill, category_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Display Order</label>
              <input
                type="number"
                value={editingSkill.display_order ?? 0}
                onChange={(e) =>
                  setEditingSkill({
                    ...editingSkill,
                    display_order: parseInt(e.target.value, 10) || 0,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="is_featured_skill"
                checked={editingSkill.is_featured || false}
                onChange={(e) =>
                  setEditingSkill({ ...editingSkill, is_featured: e.target.checked })
                }
                className="rounded border-border text-primary"
              />
              <label htmlFor="is_featured_skill" className="text-xs font-semibold text-foreground">
                Highlight on Homepage (Featured Skill)
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_enabled_skill"
                checked={editingSkill.is_enabled ?? true}
                onChange={(e) =>
                  setEditingSkill({ ...editingSkill, is_enabled: e.target.checked })
                }
                className="rounded border-border text-primary"
              />
              <label htmlFor="is_enabled_skill" className="text-xs font-semibold text-foreground">
                Active & Visible on Public Site
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Skill</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
