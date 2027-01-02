"use client";

import React, { useState } from "react";
import { Resume } from "@/lib/db/types";
import {
  upsertResumeAction,
  setActiveResumeAction,
  deleteResumeAction,
} from "@/lib/actions/resume";
import { uploadFileWithProgress } from "@/lib/storage/upload";
import { AnimatedFeedback, AnimatedModal, UploadProgressBar } from "./AdminFeedback";
import {
  FileText,
  Upload,
  Download,
  Loader2,
  Trash2,
  Eye,
  Check,
  Edit,
} from "lucide-react";

export function ResumeManager({ initialResumes }: { initialResumes: Resume[] }) {
  const [resumes, setResumes] = useState<Resume[]>(initialResumes);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingResume, setEditingResume] = useState<Partial<Resume> | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const activeResume = resumes.find((r) => r.is_active) || null;

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf") {
      setFeedback({ type: "error", text: "Please select a valid PDF document (.pdf)." });
      return;
    }

    setFeedback(null);
    setUploadProgress(0);

    try {
      const uploadRes = await uploadFileWithProgress({
        file,
        bucket: "portfolio-public",
        folder: "resumes",
        onProgress: setUploadProgress,
      });

      if (!uploadRes.success || !uploadRes.data.publicUrl) {
        setFeedback({
          type: "error",
          text: uploadRes.success ? "Failed to resolve uploaded PDF URL." : uploadRes.error,
        });
        return;
      }

      const fileSizeLabel =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      const newVersion = `${new Date().getFullYear()}.${resumes.length + 1}`;

      const dbRes = await upsertResumeAction({
        title: `R.N. THIRUKAILASH – Resume v${newVersion}`,
        file_url: uploadRes.data.publicUrl,
        file_size: fileSizeLabel,
        version: newVersion,
        is_active: true,
        is_visible: true,
      });

      if (dbRes.success && dbRes.data) {
        const created = dbRes.data;
        setResumes((prev) => [
          created,
          ...prev.map((r) => ({ ...r, is_active: false })),
        ]);
        setFeedback({
          type: "success",
          text: "New resume PDF uploaded via signed URL and activated on the public site!",
        });
      } else {
        setFeedback({
          type: "error",
          text: dbRes.error || "PDF uploaded, but failed to save database record.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Unexpected error during resume upload." });
    } finally {
      setTimeout(() => setUploadProgress(null), 500);
    }
  }

  async function handleSetActive(id: string) {
    setBusyId(id);
    setFeedback(null);
    const res = await setActiveResumeAction(id);
    if (res.success) {
      setResumes((prev) => prev.map((r) => ({ ...r, is_active: r.id === id })));
      setFeedback({ type: "success", text: "Active public resume updated." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to update active resume." });
    }
    setBusyId(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this resume version record?")) return;
    setBusyId(id);
    setFeedback(null);
    const res = await deleteResumeAction(id);
    if (res.success) {
      setResumes((prev) => prev.filter((r) => r.id !== id));
      setFeedback({ type: "success", text: "Resume version removed." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete resume version." });
    }
    setBusyId(null);
  }

  async function handleSaveMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!editingResume?.id) return;

    setSavingMeta(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertResumeAction(editingResume);
      if (res.success && res.data) {
        const saved = res.data;
        setResumes((prev) =>
          prev.map((r) => {
            if (r.id === saved.id) return saved;
            return saved.is_active ? { ...r, is_active: false } : r;
          })
        );
        setEditingResume(null);
        setFeedback({ type: "success", text: "Resume metadata updated." });
      } else {
        setModalError(res.error || "Failed to update resume metadata.");
      }
    } catch {
      setModalError("Unexpected error saving resume metadata.");
    } finally {
      setSavingMeta(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Active Resume Card */}
      {activeResume && (
        <div className="p-6 sm:p-8 rounded-3xl border border-[#00E5FF]/35 bg-card space-y-4 shadow-[0_20px_60px_-28px_rgba(0,102,255,0.4)]">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 text-xs font-semibold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>Active Public Resume</span>
            </span>
            <span className="text-xs font-mono text-muted">
              v{activeResume.version} • {activeResume.file_size || "PDF"}
            </span>
          </div>

          <h3 className="text-xl font-bold text-foreground">{activeResume.title}</h3>
          <p className="text-xs text-muted">
            All public download buttons and resume links point to this active PDF.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={activeResume.file_url}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Active PDF</span>
            </a>

            <a
              href={activeResume.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted-background"
            >
              <Eye className="w-4 h-4 text-primary" />
              <span>Preview in Browser</span>
            </a>
          </div>
        </div>
      )}

      {/* Upload Dropzone */}
      <div className="p-8 rounded-3xl border-2 border-dashed border-border bg-card/40 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 flex items-center justify-center mx-auto">
          <Upload className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-sm text-foreground">
            Upload New Resume Version (PDF)
          </h4>
          <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
            Uploaded directly to Supabase Storage via a signed URL (max 10 MB) and automatically published as the active resume.
          </p>
        </div>

        <div className="max-w-sm mx-auto">
          <UploadProgressBar progress={uploadProgress} label="Uploading PDF..." />
        </div>

        <div>
          <label className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover cursor-pointer shadow-lg">
            {uploadProgress !== null ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Select PDF File</span>
              </>
            )}
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileUpload}
              disabled={uploadProgress !== null}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Version History */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-foreground">Resume Version History</h3>

        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          {resumes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted-background border-b border-border text-muted font-mono uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {resumes.map((r) => (
                    <tr key={r.id} className="hover:bg-muted-background/40">
                      <td className="px-4 py-3 font-mono font-bold text-foreground">
                        v{r.version}
                      </td>
                      <td className="px-4 py-3 text-foreground font-semibold">
                        <div className="flex items-center gap-2">
                          <span>{r.title}</span>
                          {!r.is_visible && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-muted-background text-muted border border-border">
                              HIDDEN
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-muted">{r.file_size || "PDF"}</td>
                      <td className="px-4 py-3">
                        {r.is_active ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                            ACTIVE
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() => handleSetActive(r.id)}
                            className="text-[11px] text-primary hover:underline font-semibold disabled:opacity-50"
                          >
                            Set as Active
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalError(null);
                              setEditingResume(r);
                            }}
                            className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                            title="Edit Details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={r.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                            title="Download / View"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                          {!r.is_active && (
                            <button
                              type="button"
                              disabled={busyId === r.id}
                              onClick={() => handleDelete(r.id)}
                              className="p-1.5 rounded-lg border border-border text-muted hover:text-rose-500 disabled:opacity-50"
                              title="Delete Version"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted">
              No resume versions uploaded yet. Upload a PDF above to publish your resume.
            </div>
          )}
        </div>
      </div>

      <AnimatedModal
        open={Boolean(editingResume)}
        onClose={() => setEditingResume(null)}
        title="Edit Resume Details"
        maxWidthClass="max-w-md"
      >
        {editingResume && (
          <form onSubmit={handleSaveMeta} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Title</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={180}
                value={editingResume.title || ""}
                onChange={(e) => setEditingResume({ ...editingResume, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Version Label</label>
              <input
                type="text"
                required
                value={editingResume.version || ""}
                onChange={(e) => setEditingResume({ ...editingResume, version: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={editingResume.is_active ?? false}
                  onChange={(e) =>
                    setEditingResume({ ...editingResume, is_active: e.target.checked })
                  }
                  className="rounded border-border text-primary"
                />
                <span>Set as Active Public Resume</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={editingResume.is_visible ?? true}
                  onChange={(e) =>
                    setEditingResume({ ...editingResume, is_visible: e.target.checked })
                  }
                  className="rounded border-border text-primary"
                />
                <span>Visible on Public Site</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingResume(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMeta}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {savingMeta && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Details</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
