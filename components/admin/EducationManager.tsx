"use client";

import React, { useState } from "react";
import { Education } from "@/lib/db/types";
import { upsertEducationAction, deleteEducationAction } from "@/lib/actions/education";
import { AnimatedFeedback, AnimatedModal } from "./AdminFeedback";
import { Plus, Trash2, Edit, GraduationCap, Building2, Calendar, Loader2 } from "lucide-react";

export function EducationManager({ initialEducation }: { initialEducation: Education[] }) {
  const [educationList, setEducationList] = useState<Education[]>(initialEducation);
  const [editingEdu, setEditingEdu] = useState<Partial<Education> | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleDelete(id: string, degree: string) {
    if (!confirm(`Delete education record "${degree}"?`)) return;
    setFeedback(null);
    const res = await deleteEducationAction(id);
    if (res.success) {
      setEducationList((prev) => prev.filter((e) => e.id !== id));
      setFeedback({ type: "success", text: "Education record deleted." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete education record." });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingEdu) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertEducationAction(editingEdu);
      if (res.success && res.data) {
        const saved = res.data;
        if (editingEdu.id) {
          setEducationList((prev) => prev.map((edu) => (edu.id === saved.id ? saved : edu)));
        } else {
          setEducationList((prev) => [...prev, saved]);
        }
        setEditingEdu(null);
        setFeedback({ type: "success", text: "Education record saved." });
      } else {
        setModalError(res.error || "Failed to save education record.");
      }
    } catch {
      setModalError("Unexpected error saving record.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card/60">
        <span className="text-xs font-mono text-muted">
          {educationList.length} academic qualification entries
        </span>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setEditingEdu({
              institution: "",
              degree: "",
              department: "",
              start_year: "2024",
              graduation_year: "2027",
              current_status: "In Progress",
              description: "",
              display_order: educationList.length + 1,
              is_visible: true,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education Record</span>
        </button>
      </div>

      {educationList.length > 0 ? (
        <div className="space-y-4">
          {educationList.map((edu) => (
            <div
              key={edu.id}
              className={`p-6 rounded-2xl border bg-card flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                edu.is_visible ? "border-border" : "border-dashed border-border opacity-60"
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                    {edu.current_status}
                  </span>
                  {!edu.is_visible && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-muted-background text-muted border border-border">
                      HIDDEN
                    </span>
                  )}
                  <span className="text-xs font-mono text-muted flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {edu.start_year} – {edu.graduation_year}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-foreground">{edu.degree}</h3>
                <p className="text-xs font-semibold text-primary flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{edu.institution}</span>
                </p>
                {edu.department && (
                  <p className="text-[11px] font-mono text-muted">{edu.department}</p>
                )}
                {edu.description && (
                  <p className="text-xs text-muted max-w-2xl leading-relaxed">
                    {edu.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setEditingEdu(edu);
                  }}
                  className="p-2 rounded-xl border border-border text-muted hover:text-primary hover:bg-muted-background"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(edu.id, edu.degree)}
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
          <GraduationCap className="w-8 h-8 mx-auto text-muted/50" />
          <p>No education records added yet.</p>
        </div>
      )}

      <AnimatedModal
        open={Boolean(editingEdu)}
        onClose={() => setEditingEdu(null)}
        title={editingEdu?.id ? "Edit Education Record" : "Add Education Record"}
        maxWidthClass="max-w-lg"
      >
        {editingEdu && (
          <form onSubmit={handleSave} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Degree / Major</label>
              <input
                type="text"
                required
                value={editingEdu.degree || ""}
                onChange={(e) => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                placeholder="e.g. Bachelor of Computer Applications"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Institution / University</label>
              <input
                type="text"
                required
                value={editingEdu.institution || ""}
                onChange={(e) => setEditingEdu({ ...editingEdu, institution: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Department (Optional)</label>
                <input
                  type="text"
                  value={editingEdu.department || ""}
                  onChange={(e) => setEditingEdu({ ...editingEdu, department: e.target.value })}
                  placeholder="e.g. Department of Computer Applications"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Display Order</label>
                <input
                  type="number"
                  value={editingEdu.display_order ?? 0}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Start Year</label>
                <input
                  type="text"
                  required
                  value={editingEdu.start_year || ""}
                  onChange={(e) => setEditingEdu({ ...editingEdu, start_year: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Graduation Year</label>
                <input
                  type="text"
                  required
                  value={editingEdu.graduation_year || ""}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, graduation_year: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Status / Progress</label>
              <input
                type="text"
                value={editingEdu.current_status || ""}
                onChange={(e) => setEditingEdu({ ...editingEdu, current_status: e.target.value })}
                placeholder="e.g. Expected Graduation: 2027"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Curriculum Description</label>
              <textarea
                rows={3}
                value={editingEdu.description || ""}
                onChange={(e) => setEditingEdu({ ...editingEdu, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={editingEdu.is_visible ?? true}
                onChange={(e) => setEditingEdu({ ...editingEdu, is_visible: e.target.checked })}
                className="rounded border-border text-primary"
              />
              <span>Visible on Public Site</span>
            </label>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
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
                <span>Save Record</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
