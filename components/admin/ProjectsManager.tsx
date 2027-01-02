"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Project } from "@/lib/db/types";
import {
  upsertProjectAction,
  deleteProjectAction,
  toggleProjectPublishAction,
  duplicateProjectAction,
} from "@/lib/actions/projects";
import {
  uploadFileWithProgress,
  extractPublicStoragePath,
  deleteStorageObject,
} from "@/lib/storage/upload";
import {
  AnimatedFeedback,
  AnimatedModal,
  UploadProgressBar,
} from "./AdminFeedback";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Eye,
  Loader2,
  Sparkles,
  Camera,
  FolderGit2,
  X,
} from "lucide-react";

export function ProjectsManager({
  initialProjects,
  publicSiteUrl = "",
}: {
  initialProjects: Project[];
  publicSiteUrl?: string;
}) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = projects.filter((p) => {
    const matchCat = filterCategory === "All" || p.category === filterCategory;
    const matchQuery =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.short_description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQuery;
  });

  async function handleTogglePublish(id: string, currentStatus: string) {
    setFeedback(null);
    const res = await toggleProjectPublishAction(id, currentStatus);
    if (res.success && res.data?.newStatus) {
      const nextStatus = res.data.newStatus;
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
      );
      setFeedback({ type: "success", text: `Project status updated to ${nextStatus}.` });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to update project status." });
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) return;

    setFeedback(null);
    const res = await deleteProjectAction(id);
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ type: "success", text: "Project deleted." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete project." });
    }
  }

  async function handleDuplicate(id: string) {
    setFeedback(null);
    const res = await duplicateProjectAction(id);
    if (res.success && res.data) {
      const created = res.data;
      setProjects((prev) => [created, ...prev]);
      setFeedback({ type: "success", text: "Project duplicated as Draft." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to duplicate project." });
    }
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingProject) return;

    setModalError(null);
    setUploadProgress(0);

    const res = await uploadFileWithProgress({
      file,
      bucket: "portfolio-public",
      folder: "projects",
      onProgress: setUploadProgress,
    });

    if (res.success && res.data.publicUrl) {
      setEditingProject((prev) =>
        prev ? { ...prev, cover_image_url: res.data.publicUrl } : prev
      );
    } else {
      setModalError(res.success ? "Failed to resolve cover URL." : res.error);
    }
    setTimeout(() => setUploadProgress(null), 500);
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingProject) return;

    setModalError(null);
    setUploadProgress(0);

    const res = await uploadFileWithProgress({
      file,
      bucket: "portfolio-public",
      folder: "projects",
      onProgress: setUploadProgress,
    });

    if (res.success && res.data.publicUrl) {
      setEditingProject((prev) =>
        prev
          ? { ...prev, gallery_images: [...(prev.gallery_images || []), res.data.publicUrl!] }
          : prev
      );
    } else {
      setModalError(res.success ? "Failed to resolve gallery URL." : res.error);
    }
    setTimeout(() => setUploadProgress(null), 500);
  }

  async function handleRemoveGalleryImage(url: string) {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      gallery_images: (editingProject.gallery_images || []).filter((img) => img !== url),
    });
    const path = extractPublicStoragePath(url);
    if (path) {
      await deleteStorageObject("portfolio-public", path);
    }
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProject) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertProjectAction(editingProject);
      if (res.success && res.data) {
        const saved = res.data;
        if (editingProject.id) {
          setProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        } else {
          setProjects((prev) => [saved, ...prev]);
        }
        setEditingProject(null);
        setFeedback({ type: "success", text: "Project saved and synced with Supabase." });
      } else {
        setModalError(res.error || "Failed to save project.");
      }
    } catch {
      setModalError("Unexpected error saving project.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Action and Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card/60 backdrop-blur-md">
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {["All", "Professional", "Personal"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                filterCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted hover:text-foreground hover:bg-muted-background"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter projects..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-border bg-background text-xs text-foreground"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setEditingProject({
                title: "",
                slug: "",
                category: "Professional",
                short_description: "",
                full_description: "",
                gallery_images: [],
                technologies: [],
                features: [],
                dev_status: "Completed",
                status: "draft",
                is_featured: false,
                display_order: projects.length + 1,
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted-background border-b border-border text-muted font-mono uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Dev Status</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((project) => (
                  <tr key={project.id} className="hover:bg-muted-background/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-foreground text-sm">{project.title}</div>
                      <div className="text-muted text-[11px] line-clamp-1 max-w-sm">
                        {project.short_description}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-foreground font-mono">{project.category}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(project.id, project.status)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                          project.status === "published"
                            ? "bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/30"
                            : "bg-amber-500/10 text-amber-500 border-amber-500/30"
                        }`}
                        title="Click to toggle publish status"
                      >
                        {project.status.toUpperCase()}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted">{project.dev_status}</td>
                    <td className="px-4 py-3">
                      {project.is_featured ? (
                        <span className="text-amber-500 font-semibold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Yes</span>
                        </span>
                      ) : (
                        <span className="text-muted">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {project.status === "published" && (
                          <a
                            href={`${publicSiteUrl}/projects/${project.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                            title="Preview Public Page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDuplicate(project.id)}
                          className="p-1.5 rounded-lg border border-border text-muted hover:text-foreground"
                          title="Duplicate Project"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setEditingProject(project);
                          }}
                          className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                          title="Edit Project"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(project.id, project.title)}
                          className="p-1.5 rounded-lg border border-border text-muted hover:text-rose-500"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-muted space-y-2">
            <FolderGit2 className="w-8 h-8 mx-auto text-muted/50" />
            <p>No projects match your filters yet.</p>
          </div>
        )}
      </div>

      {/* Animated Create/Edit Modal */}
      <AnimatedModal
        open={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        title={editingProject?.id ? "Edit Project" : "Create New Project"}
        maxWidthClass="max-w-3xl"
      >
        {editingProject && (
          <form onSubmit={handleSaveProject} className="space-y-6">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            {/* Cover Image */}
            <div className="p-4 rounded-xl border border-border bg-muted-background/40 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative w-28 h-16 rounded-lg bg-slate-900 overflow-hidden border border-border shrink-0">
                  {editingProject.cover_image_url ? (
                    <Image
                      src={editingProject.cover_image_url}
                      alt="Cover"
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-muted font-mono">
                      No Image
                    </div>
                  )}
                </div>
                <div className="space-y-1.5 flex-1">
                  <span className="text-xs font-semibold text-foreground block">
                    Cover Image (JPEG, PNG, WebP, GIF — max 10 MB)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold cursor-pointer hover:bg-muted-background">
                      <Camera className="w-3.5 h-3.5 text-primary" />
                      <span>{uploadProgress !== null ? "Uploading..." : "Upload Cover"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleCoverUpload}
                        disabled={uploadProgress !== null}
                        className="hidden"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold cursor-pointer hover:bg-muted-background">
                      <Plus className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>Add Gallery Image</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleGalleryUpload}
                        disabled={uploadProgress !== null}
                        className="hidden"
                      />
                    </label>
                    {editingProject.cover_image_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject((prev) =>
                            prev ? { ...prev, cover_image_url: null } : prev
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove Cover</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <UploadProgressBar progress={uploadProgress} label="Uploading project media..." />

              {editingProject.gallery_images && editingProject.gallery_images.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {editingProject.gallery_images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative w-16 h-12 rounded-md overflow-hidden border border-border group">
                      <Image src={url} alt={`Gallery ${idx + 1}`} fill className="object-cover" sizes="64px" />
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(url)}
                        aria-label="Remove gallery image"
                        className="absolute top-0.5 right-0.5 p-0.5 rounded bg-slate-950/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Project Title</label>
                <input
                  type="text"
                  required
                  value={editingProject.title || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Slug (URL)</label>
                <input
                  type="text"
                  value={editingProject.slug || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                  placeholder="Leave empty to auto-generate"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Category</label>
                <select
                  value={editingProject.category || "Professional"}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as Project["category"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                >
                  <option value="Professional">Professional</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Development Status</label>
                <select
                  value={editingProject.dev_status || "Completed"}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      dev_status: e.target.value as Project["dev_status"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                >
                  <option value="Completed">Completed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Beta">Beta</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Publishing Status</label>
                <select
                  value={editingProject.status || "published"}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      status: e.target.value as Project["status"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Display Order</label>
                <input
                  type="number"
                  value={editingProject.display_order ?? 0}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Short Description</label>
              <input
                type="text"
                required
                minLength={5}
                value={editingProject.short_description || ""}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, short_description: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Project Objective</label>
              <input
                type="text"
                value={editingProject.objective || ""}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, objective: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Full Architectural Description</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={editingProject.full_description || ""}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, full_description: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Technologies (Comma separated)</label>
              <input
                type="text"
                value={editingProject.technologies?.join(", ") || ""}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    technologies: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="React, Next.js, PostgreSQL"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Key Features (One per line)</label>
              <textarea
                rows={3}
                value={editingProject.features?.join("\n") || ""}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    features: e.target.value
                      .split("\n")
                      .map((f) => f.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Feature 1&#10;Feature 2"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">GitHub URL (Optional)</label>
                <input
                  type="url"
                  value={editingProject.github_url || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, github_url: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Live Demo URL (Optional)</label>
                <input
                  type="url"
                  value={editingProject.demo_url || ""}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, demo_url: e.target.value })
                  }
                  placeholder="https://app.example.com"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_featured"
                checked={editingProject.is_featured || false}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, is_featured: e.target.checked })
                }
                className="rounded border-border text-primary"
              />
              <label htmlFor="is_featured" className="text-xs font-semibold text-foreground">
                Mark as Featured Project on Public Homepage
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted hover:text-foreground"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Project</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
