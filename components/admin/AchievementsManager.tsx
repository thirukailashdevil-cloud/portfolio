"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Achievement } from "@/lib/db/types";
import { upsertAchievementAction, deleteAchievementAction } from "@/lib/actions/achievements";
import {
  uploadFileWithProgress,
  getPrivateSignedUrl,
} from "@/lib/storage/upload";
import {
  AnimatedFeedback,
  AnimatedModal,
  UploadProgressBar,
} from "./AdminFeedback";
import {
  Plus,
  Trash2,
  Edit,
  Award,
  Calendar,
  Camera,
  Loader2,
  Lock,
  ExternalLink,
  X,
} from "lucide-react";

export function AchievementsManager({ initialAchievements }: { initialAchievements: Achievement[] }) {
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [editingAch, setEditingAch] = useState<Partial<Achievement> | null>(null);
  const [isPrivateCert, setIsPrivateCert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete achievement "${title}"?`)) return;
    setFeedback(null);
    const res = await deleteAchievementAction(id);
    if (res.success) {
      setAchievements((prev) => prev.filter((a) => a.id !== id));
      setFeedback({ type: "success", text: "Achievement deleted." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete achievement." });
    }
  }

  async function handleViewPrivate(certUrl: string) {
    const path = certUrl.slice("private:".length);
    const res = await getPrivateSignedUrl(path);
    if (res.success) {
      window.open(res.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setFeedback({ type: "error", text: res.error });
    }
  }

  async function handleCertificateUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingAch) return;

    setModalError(null);
    setUploadProgress(0);

    const bucket = isPrivateCert ? "portfolio-private" : "portfolio-public";
    const res = await uploadFileWithProgress({
      file,
      bucket,
      folder: "certificates",
      onProgress: setUploadProgress,
    });

    if (res.success) {
      const ref = res.data.privateRef || res.data.publicUrl;
      setEditingAch((prev) => (prev ? { ...prev, certificate_url: ref } : prev));
    } else {
      setModalError(res.error);
    }
    setTimeout(() => setUploadProgress(null), 500);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAch) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertAchievementAction(editingAch);
      if (res.success && res.data) {
        const saved = res.data;
        if (editingAch.id) {
          setAchievements((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
        } else {
          setAchievements((prev) => [...prev, saved]);
        }
        setEditingAch(null);
        setFeedback({ type: "success", text: "Achievement saved." });
      } else {
        setModalError(res.error || "Save failed.");
      }
    } catch {
      setModalError("Unexpected error saving achievement.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card/60">
        <span className="text-xs font-mono text-muted">
          {achievements.length} achievements recorded
        </span>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setIsPrivateCert(false);
            setEditingAch({
              title: "",
              category: "Martial Arts",
              description: "",
              date: "",
              organization: "",
              certificate_url: null,
              is_featured: false,
              display_order: achievements.length + 1,
              is_visible: true,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {achievements.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => {
            const isPriv = ach.certificate_url?.startsWith("private:") ?? false;
            return (
              <div
                key={ach.id}
                className={`p-6 rounded-2xl border bg-card space-y-4 flex flex-col justify-between ${
                  ach.is_visible ? "border-border" : "border-dashed border-border opacity-60"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                      {ach.category}
                    </span>
                    <span className="text-xs font-mono text-muted flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {ach.date}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-400 shrink-0" />
                      <span>{ach.title}</span>
                    </h3>
                    <p className="text-xs font-medium text-primary mt-1">{ach.organization}</p>
                  </div>

                  <p className="text-xs text-muted leading-relaxed line-clamp-3">
                    {ach.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-border">
                  <div className="text-[11px] font-mono text-muted flex items-center gap-1.5">
                    {isPriv ? (
                      <button
                        type="button"
                        onClick={() => handleViewPrivate(ach.certificate_url!)}
                        className="inline-flex items-center gap-1 text-amber-500 hover:underline"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Private Certificate</span>
                      </button>
                    ) : ach.certificate_url ? (
                      <a
                        href={ach.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Public Certificate</span>
                      </a>
                    ) : (
                      <span>No file attached</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalError(null);
                        setIsPrivateCert(isPriv);
                        setEditingAch(ach);
                      }}
                      className="p-2 rounded-xl border border-border text-muted hover:text-primary"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ach.id, ach.title)}
                      className="p-2 rounded-xl border border-border text-muted hover:text-rose-500"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 rounded-2xl border border-dashed border-border text-center text-xs text-muted space-y-2">
          <Award className="w-8 h-8 mx-auto text-muted/50" />
          <p>No achievements recorded yet.</p>
        </div>
      )}

      <AnimatedModal
        open={Boolean(editingAch)}
        onClose={() => setEditingAch(null)}
        title={editingAch?.id ? "Edit Achievement" : "Add Achievement"}
        maxWidthClass="max-w-xl"
      >
        {editingAch && (
          <form onSubmit={handleSave} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="p-4 rounded-xl border border-border bg-muted-background/40 space-y-3">
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-16 rounded-lg bg-slate-900 overflow-hidden border border-border shrink-0 flex items-center justify-center">
                  {editingAch.certificate_url &&
                  !editingAch.certificate_url.startsWith("private:") &&
                  !editingAch.certificate_url.endsWith(".pdf") ? (
                    <Image
                      src={editingAch.certificate_url}
                      alt="Certificate"
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : editingAch.certificate_url?.startsWith("private:") ? (
                    <Lock className="w-5 h-5 text-amber-400" />
                  ) : (
                    <span className="text-[10px] text-muted font-mono">
                      {editingAch.certificate_url ? "PDF" : "No Cert"}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 flex-1">
                  <span className="text-xs font-semibold text-foreground block">
                    Certificate / Award File (Image or PDF, max 10 MB)
                  </span>
                  <label className="flex items-center gap-2 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      checked={isPrivateCert}
                      onChange={(e) => setIsPrivateCert(e.target.checked)}
                      className="rounded border-border text-primary"
                    />
                    <span>Store in private bucket (admin-only signed URL)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold cursor-pointer hover:bg-muted-background">
                      <Camera className="w-3.5 h-3.5 text-primary" />
                      <span>{uploadProgress !== null ? "Uploading..." : "Upload Certificate"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleCertificateUpload}
                        disabled={uploadProgress !== null}
                        className="hidden"
                      />
                    </label>
                    {editingAch.certificate_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingAch((prev) =>
                            prev ? { ...prev, certificate_url: null } : prev
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <UploadProgressBar progress={uploadProgress} label="Uploading certificate..." />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Achievement Title</label>
              <input
                type="text"
                required
                value={editingAch.title || ""}
                onChange={(e) => setEditingAch({ ...editingAch, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Category</label>
                <input
                  type="text"
                  required
                  value={editingAch.category || ""}
                  onChange={(e) => setEditingAch({ ...editingAch, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Date / Period</label>
                <input
                  type="text"
                  required
                  value={editingAch.date || ""}
                  onChange={(e) => setEditingAch({ ...editingAch, date: e.target.value })}
                  placeholder="e.g. 2024"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-foreground">Conferring Organization</label>
                <input
                  type="text"
                  required
                  value={editingAch.organization || ""}
                  onChange={(e) => setEditingAch({ ...editingAch, organization: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Display Order</label>
                <input
                  type="number"
                  value={editingAch.display_order ?? 0}
                  onChange={(e) =>
                    setEditingAch({
                      ...editingAch,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Description & Context</label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={editingAch.description || ""}
                onChange={(e) => setEditingAch({ ...editingAch, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={editingAch.is_featured || false}
                  onChange={(e) => setEditingAch({ ...editingAch, is_featured: e.target.checked })}
                  className="rounded border-border text-primary"
                />
                <span>Featured on Homepage</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={editingAch.is_visible ?? true}
                  onChange={(e) => setEditingAch({ ...editingAch, is_visible: e.target.checked })}
                  className="rounded border-border text-primary"
                />
                <span>Visible on Public Site</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingAch(null)}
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
                <span>Save Achievement</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
