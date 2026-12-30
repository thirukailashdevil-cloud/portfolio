"use server";

import { requireAdmin, logAdminActivity } from "@/lib/supabase/admin";
import { sanitizeUrl, isValidUuid } from "@/lib/env";
import { revalidatePath } from "next/cache";
import type { Project, ActionResult } from "@/lib/db/types";

const VALID_CATEGORIES = ["Professional", "Personal"] as const;
const VALID_DEV_STATUSES = ["Completed", "In Progress", "Beta"] as const;
const VALID_STATUSES = ["draft", "published", "archived"] as const;

export async function upsertProjectAction(
  projectData: Partial<Project>
): Promise<ActionResult<Project>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };

  const title = (projectData.title || "").trim();
  const shortDescription = (projectData.short_description || "").trim();
  const fullDescription = (projectData.full_description || "").trim();

  if (title.length < 2 || title.length > 160) {
    return { success: false, error: "Project title must be 2 to 160 characters." };
  }
  if (shortDescription.length < 5 || shortDescription.length > 500) {
    return { success: false, error: "Short description must be 5 to 500 characters." };
  }
  if (fullDescription.length < 10 || fullDescription.length > 10000) {
    return { success: false, error: "Full description must be 10 to 10,000 characters." };
  }

  const category = VALID_CATEGORIES.includes(projectData.category as any)
    ? projectData.category!
    : "Professional";
  const devStatus = VALID_DEV_STATUSES.includes(projectData.dev_status as any)
    ? projectData.dev_status!
    : "Completed";
  const status = VALID_STATUSES.includes(projectData.status as any)
    ? projectData.status!
    : "draft";

  const rawSlug =
    projectData.slug?.trim() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  const slug = rawSlug.slice(0, 120) || `project-${Date.now()}`;

  const githubUrl = projectData.github_url?.trim()
    ? sanitizeUrl(projectData.github_url)
    : null;
  if (projectData.github_url?.trim() && !githubUrl) {
    return { success: false, error: "GitHub URL must be a valid http(s) URL." };
  }

  const demoUrl = projectData.demo_url?.trim()
    ? sanitizeUrl(projectData.demo_url)
    : null;
  if (projectData.demo_url?.trim() && !demoUrl) {
    return { success: false, error: "Live demo URL must be a valid http(s) URL." };
  }

  const coverUrl = projectData.cover_image_url?.trim()
    ? sanitizeUrl(projectData.cover_image_url, { allowRelative: true })
    : null;

  const galleryImages = (projectData.gallery_images || [])
    .map((u) => sanitizeUrl(u, { allowRelative: true }))
    .filter((u): u is string => Boolean(u));

  const payload = {
    title,
    slug,
    category,
    short_description: shortDescription,
    full_description: fullDescription,
    cover_image_url: coverUrl,
    gallery_images: galleryImages,
    technologies: (projectData.technologies || []).map((t) => t.trim()).filter(Boolean).slice(0, 30),
    features: (projectData.features || []).map((f) => f.trim()).filter(Boolean).slice(0, 30),
    objective: projectData.objective?.trim() || null,
    github_url: githubUrl,
    demo_url: demoUrl,
    dev_status: devStatus,
    status,
    is_featured: Boolean(projectData.is_featured),
    display_order: Number.isFinite(projectData.display_order) ? Number(projectData.display_order) : 0,
    updated_at: new Date().toISOString(),
  };

  try {
    const isNew = !projectData.id;
    if (!isNew && !isValidUuid(projectData.id)) {
      return { success: false, error: "Invalid project ID." };
    }

    const result = isNew
      ? await auth.supabase.from("projects").insert(payload).select().single()
      : await auth.supabase
          .from("projects")
          .update(payload)
          .eq("id", projectData.id!)
          .select()
          .single();

    if (result.error) {
      return { success: false, error: result.error.message };
    }

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      isNew ? "CREATE" : "UPDATE",
      "project",
      result.data.id,
      { title, slug, status }
    );

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin/projects");
    revalidatePath("/admin/dashboard");
    revalidatePath("/sitemap.xml");

    return { success: true, data: result.data as Project };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save project.",
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid project ID." };

  try {
    const { error } = await auth.supabase.from("projects").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DELETE", "project", id);

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    revalidatePath("/admin/dashboard");
    revalidatePath("/sitemap.xml");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete project.",
    };
  }
}

export async function toggleProjectPublishAction(
  id: string,
  currentStatus: string
): Promise<ActionResult<{ newStatus: "published" | "draft" }>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid project ID." };

  try {
    const newStatus = currentStatus === "published" ? "draft" : "published";
    const { data, error } = await auth.supabase
      .from("projects")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("slug")
      .single();

    if (error) return { success: false, error: error.message };

    await logAdminActivity(
      auth.supabase,
      auth.user.id,
      newStatus === "published" ? "PUBLISH" : "UNPUBLISH",
      "project",
      id
    );

    revalidatePath("/");
    revalidatePath("/projects");
    if (data?.slug) revalidatePath(`/projects/${data.slug}`);
    revalidatePath("/admin/projects");
    revalidatePath("/admin/dashboard");
    revalidatePath("/sitemap.xml");

    return { success: true, data: { newStatus } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update project status.",
    };
  }
}

export async function duplicateProjectAction(
  id: string
): Promise<ActionResult<Project>> {
  const auth = await requireAdmin();
  if (!auth.ok) return { success: false, error: auth.error };
  if (!isValidUuid(id)) return { success: false, error: "Invalid project ID." };

  try {
    const { data: original, error: fetchError } = await auth.supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !original) {
      return { success: false, error: "Project not found." };
    }

    const { id: _id, created_at: _c, updated_at: _u, ...rest } = original;
    const newSlug = `${original.slug}-copy-${Date.now().toString().slice(-5)}`.slice(0, 120);
    const newTitle = `${original.title} (Copy)`.slice(0, 160);

    const { data, error: insertError } = await auth.supabase
      .from("projects")
      .insert({
        ...rest,
        title: newTitle,
        slug: newSlug,
        status: "draft",
        is_featured: false,
      })
      .select()
      .single();

    if (insertError) return { success: false, error: insertError.message };

    await logAdminActivity(auth.supabase, auth.user.id, "DUPLICATE", "project", data.id, {
      originalId: id,
    });

    revalidatePath("/admin/projects");
    revalidatePath("/admin/dashboard");
    return { success: true, data: data as Project };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to duplicate project.",
    };
  }
}
