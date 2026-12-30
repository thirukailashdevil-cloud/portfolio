"use client";

import React, { useState } from "react";
import { SocialLink } from "@/lib/db/types";
import { upsertSocialLinkAction, deleteSocialLinkAction } from "@/lib/actions/social-links";
import { AnimatedFeedback, AnimatedModal } from "./AdminFeedback";
import {
  Plus,
  Trash2,
  Edit,
  Share2,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  Mail,
  Loader2,
} from "lucide-react";

export function SocialLinksManager({ initialLinks }: { initialLinks: SocialLink[] }) {
  const [links, setLinks] = useState<SocialLink[]>(initialLinks);
  const [editingLink, setEditingLink] = useState<Partial<SocialLink> | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleDelete(id: string, platform: string) {
    if (!confirm(`Delete link for "${platform}"?`)) return;
    setFeedback(null);
    const res = await deleteSocialLinkAction(id);
    if (res.success) {
      setLinks((prev) => prev.filter((l) => l.id !== id));
      setFeedback({ type: "success", text: "Social link deleted." });
    } else {
      setFeedback({ type: "error", text: res.error || "Failed to delete social link." });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingLink) return;

    setLoading(true);
    setModalError(null);
    setFeedback(null);

    try {
      const res = await upsertSocialLinkAction(editingLink);
      if (res.success && res.data) {
        const saved = res.data;
        if (editingLink.id) {
          setLinks((prev) => prev.map((l) => (l.id === saved.id ? saved : l)));
        } else {
          setLinks((prev) => [...prev, saved]);
        }
        setEditingLink(null);
        setFeedback({ type: "success", text: "Social link saved." });
      } else {
        setModalError(res.error || "Save failed.");
      }
    } catch {
      setModalError("Unexpected error saving social link.");
    } finally {
      setLoading(false);
    }
  }

  const getIcon = (iconName: string) => {
    const lower = iconName.toLowerCase();
    if (lower.includes("github")) return <Github className="w-4 h-4" />;
    if (lower.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
    if (lower.includes("instagram")) return <Instagram className="w-4 h-4" />;
    if (lower.includes("facebook")) return <Facebook className="w-4 h-4" />;
    if (lower.includes("mail")) return <Mail className="w-4 h-4" />;
    return <Share2 className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <AnimatedFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card/60">
        <span className="text-xs font-mono text-muted">
          {links.length} social connection profiles configured
        </span>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setEditingLink({
              platform: "",
              url: "",
              icon: "Github",
              display_order: links.length + 1,
              is_visible: true,
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover"
        >
          <Plus className="w-4 h-4" />
          <span>Add Social Link</span>
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {links.length > 0 ? (
          <div className="divide-y divide-border">
            {links.map((link) => (
              <div
                key={link.id}
                className={`p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-muted-background/40 transition-colors ${
                  link.is_visible ? "" : "opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-muted-background border border-border flex items-center justify-center text-primary shrink-0">
                    {getIcon(link.icon || link.platform)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-foreground">{link.platform}</h4>
                      {!link.is_visible && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-muted-background text-muted font-mono">
                          HIDDEN
                        </span>
                      )}
                    </div>
                    <a
                      href={link.url}
                      target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                      rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      className="text-xs text-muted hover:text-primary transition-colors truncate max-w-sm block"
                    >
                      {link.url}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setEditingLink(link);
                    }}
                    className="p-2 rounded-xl border border-border text-muted hover:text-primary hover:bg-muted-background"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(link.id, link.platform)}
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
          <div className="py-12 text-center text-xs text-muted">
            No social links configured yet.
          </div>
        )}
      </div>

      <AnimatedModal
        open={Boolean(editingLink)}
        onClose={() => setEditingLink(null)}
        title={editingLink?.id ? "Edit Social Link" : "Add Social Link"}
        maxWidthClass="max-w-md"
      >
        {editingLink && (
          <form onSubmit={handleSave} className="space-y-4">
            <AnimatedFeedback
              feedback={modalError ? { type: "error", text: modalError } : null}
              onDismiss={() => setModalError(null)}
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Platform Name</label>
              <input
                type="text"
                required
                value={editingLink.platform || ""}
                onChange={(e) => setEditingLink({ ...editingLink, platform: e.target.value })}
                placeholder="e.g. GitHub / LinkedIn / Email"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Profile URL or mailto:</label>
              <input
                type="text"
                required
                value={editingLink.url || ""}
                onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                placeholder="https://... or mailto:..."
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Icon Identifier</label>
                <select
                  value={editingLink.icon || "Github"}
                  onChange={(e) => setEditingLink({ ...editingLink, icon: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                >
                  <option value="Github">GitHub</option>
                  <option value="Linkedin">LinkedIn</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Mail">Email</option>
                  <option value="Link">Generic Link</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Display Order</label>
                <input
                  type="number"
                  value={editingLink.display_order ?? 0}
                  onChange={(e) =>
                    setEditingLink({
                      ...editingLink,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={editingLink.is_visible ?? true}
                onChange={(e) => setEditingLink({ ...editingLink, is_visible: e.target.checked })}
                className="rounded border-border text-primary"
              />
              <span>Visible on Public Site</span>
            </label>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingLink(null)}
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
                <span>Save Link</span>
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>
    </div>
  );
}
