"use client";

import React, { useState } from "react";
import { Experience } from "@/lib/db/types";
import {
  upsertExperienceAction,
  deleteExperienceAction,
} from "@/lib/actions/experience";
import { AnimatedFeedback, AnimatedModal } from "./AdminFeedback";
import { Plus, Trash2, Edit, Calendar, Building2, Loader2, Briefcase } from "lucide-react";

export function ExperienceManager({ initialExperiences }: { initialExperiences: Experience[] }) {
  const [experiences, setExperiences] = useState<Experience[]>(initialExperiences);
  const [editingExp, setEditingExp] = useState<Partial<Experience> | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete experience "${title}"?`)) return;
    setFeedback(null);
    const res = await deleteExperienceAction(id);
    if (res.success) {
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      setFeedback({ type: "success", text: "Experience entry deleted." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete experience." });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingExp) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertExperienceAction(editingExp);
      if (res.success && res.data) {
        const saved = res.data;
        if (editingExp.id) {
          setExperiences((prev) => prev.map((exp) => (exp.id === saved.id ? saved : exp)));
        } else {
          setExperiences((prev) => [...prev, saved]);
        }
        setEditingExp(null);
        setFeedback({ type: "success", text: "Experience entry saved." });
      } else {
        setModalError(res.error || "Save failed.");
      }
    } catch {
      setModalError("Unexpected error saving experience.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card/60">
        <span className="text-xs font-mono text-muted">
          {experiences.length} career & leadership entries recorded
        </span>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setEditingExp({
              position: "",
              organization: "",
              employment_type: "Internship",
              start_date: "",
              end_date: "",
              is_current: false,
              description: "",
              responsibilities: [],
              display_order: experiences.length + 1,
              is_visible: true,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {experiences.length > 0 ? (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className={`p-6 rounded-2xl border bg-card flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                exp.is_visible ? "border-border" : "border-dashed border-border opacity-60"
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30">
                    {exp.employment_type}
                  </span>
                  {!exp.is_visible && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-muted-background text-muted border border-border">
                      HIDDEN
                    </span>
                  )}
                  <span className="text-xs font-mono text-muted flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-foreground">{exp.position}</h3>
                <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{exp.organization}</span>
                </p>
                <p className="text-xs text-muted max-w-2xl leading-relaxed">{exp.description}</p>
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <p className="text-[11px] font-mono text-[#00E5FF]/85">
                    {exp.responsibilities.length} key responsibilit{exp.responsibilities.length === 1 ? "y" : "ies"} • Order #{exp.display_order}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingExp(exp);
                  }}
                  className="p-2 rounded-xl border border-border text-muted hover:text-primary hover:bg-muted-background"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(exp.id, exp.position)}
                  className="p-2 rounded-xl border border-border text-muted hover:text-rose-500 hover:bg-muted-background"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 rounded-2xl border border-dashed border-border text-center text-xs text-muted space-y-2">
          <Briefcase className="w-8 h-8 mx-auto text-muted/50" />
          <p>No experience entries recorded yet.</p>
        </div>
      )}

      <AnimatedModal
        open={Boolean(editingExp)}
        onClose={() => setEditingExp(null)}
        title={editingExp?.id ? "Edit Experience Entry" : "Add Experience Entry"}
        maxWidthClass="max-w-2xl"
      >
        {editingExp && (
          <form onSubmit={handleSave} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Position / Title</label>
                <input
                  type="text"
                  required
                  value={editingExp.position || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, position: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Organization / Company</label>
                <input
                  type="text"
                  required
                  value={editingExp.organization || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, organization: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Employment Type</label>
                <select
                  value={editingExp.employment_type || "Internship"}
                  onChange={(e) =>
                    setEditingExp({
                      ...editingExp,
                      employment_type: e.target.value as Experience["employment_type"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                >
                  <option value="Internship">Internship</option>
                  <option value="Leadership">Leadership</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Start Date</label>
                <input
                  type="text"
                  required
                  value={editingExp.start_date || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, start_date: e.target.value })}
                  placeholder="e.g. July 2026"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">End Date</label>
                <input
                  type="text"
                  disabled={editingExp.is_current}
                  value={editingExp.end_date || ""}
                  onChange={(e) => setEditingExp({ ...editingExp, end_date: e.target.value })}
                  placeholder="e.g. August 2026"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground disabled:opacity-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Display Order</label>
                <input
                  type="number"
                  value={editingExp.display_order ?? 0}
                  onChange={(e) =>
                    setEditingExp({
                      ...editingExp,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="flex flex-col justify-center gap-2 pt-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={editingExp.is_current || false}
                    onChange={(e) => setEditingExp({ ...editingExp, is_current: e.target.checked })}
                    className="rounded border-border text-primary"
                  />
                  <span>Currently Active Role</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={editingExp.is_visible ?? true}
                    onChange={(e) => setEditingExp({ ...editingExp, is_visible: e.target.checked })}
                    className="rounded border-border text-primary"
                  />
                  <span>Visible on Public Site</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Description</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={editingExp.description || ""}
                onChange={(e) => setEditingExp({ ...editingExp, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Responsibilities (One per line)
              </label>
              <textarea
                rows={3}
                value={editingExp.responsibilities?.join("\n") || ""}
                onChange={(e) =>
                  setEditingExp({
                    ...editingExp,
                    responsibilities: e.target.value
                      .split("\n")
                      .map((r) => r.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Engineered performant frontend components&#10;Integrated backend APIs"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingExp(null)}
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
                <span>Save Entry</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
