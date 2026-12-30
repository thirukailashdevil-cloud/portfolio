import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Profile,
  Project,
  Skill,
  SkillCategory,
  Experience,
  Education,
  Achievement,
  Resume,
  SocialLink,
  ContactMessage,
  AdminActivityLog,
  DashboardStats,
  QueryResult,
} from "./types";

/**
 * Strict Admin CMS queries.
 * - Never returns fallback/preview dummy data.
 * - Never filters out draft/hidden/disabled rows so admins manage ALL records.
 * - Always distinguishes empty DB results from real database errors.
 * - Callers MUST pass a SupabaseClient already verified by requireAdminOrRedirect().
 */

export async function getAdminDashboardStats(
  supabase: SupabaseClient
): Promise<QueryResult<DashboardStats>> {
  try {
    const results = await Promise.all([
      supabase.from("projects").select("*", { count: "exact", head: true }),
      supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("projects").select("*", { count: "exact", head: true }).eq("status", "draft"),
      supabase.from("skills").select("*", { count: "exact", head: true }),
      supabase.from("experiences").select("*", { count: "exact", head: true }),
      supabase.from("education").select("*", { count: "exact", head: true }),
      supabase.from("achievements").select("*", { count: "exact", head: true }),
      supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("status", "unread"),
    ]);

    const firstError = results.find((r) => r.error)?.error;
    if (firstError) {
      return {
        data: {
          totalProjects: 0,
          publishedProjects: 0,
          draftProjects: 0,
          totalSkills: 0,
          experienceEntries: 0,
          educationEntries: 0,
          achievements: 0,
          unreadMessages: 0,
        },
        status: "error",
        error: firstError.message,
      };
    }

    return {
      data: {
        totalProjects: results[0].count ?? 0,
        publishedProjects: results[1].count ?? 0,
        draftProjects: results[2].count ?? 0,
        totalSkills: results[3].count ?? 0,
        experienceEntries: results[4].count ?? 0,
        educationEntries: results[5].count ?? 0,
        achievements: results[6].count ?? 0,
        unreadMessages: results[7].count ?? 0,
      },
      status: "ok",
      error: null,
    };
  } catch (err) {
    return {
      data: {
        totalProjects: 0,
        publishedProjects: 0,
        draftProjects: 0,
        totalSkills: 0,
        experienceEntries: 0,
        educationEntries: 0,
        achievements: 0,
        unreadMessages: 0,
      },
      status: "error",
      error: err instanceof Error ? err.message : "Failed to load dashboard statistics.",
    };
  }
}

export async function getAdminProfile(
  supabase: SupabaseClient
): Promise<QueryResult<Profile | null>> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    return { data: null, status: "error", error: error.message };
  }
  return {
    data: (data as Profile) || null,
    status: data ? "ok" : "empty",
    error: null,
  };
}

export async function getAdminProjects(
  supabase: SupabaseClient,
  limit?: number
): Promise<QueryResult<Project[]>> {
  let query = supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as Project[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminSkillCategories(
  supabase: SupabaseClient
): Promise<QueryResult<SkillCategory[]>> {
  const { data, error } = await supabase
    .from("skill_categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as SkillCategory[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminSkills(
  supabase: SupabaseClient
): Promise<QueryResult<Skill[]>> {
  const { data, error } = await supabase
    .from("skills")
    .select("*, skill_categories(name)")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = ((data as any[]) || []).map((item) => ({
    ...item,
    category_name: item.skill_categories?.name || "General",
  })) as Skill[];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminExperiences(
  supabase: SupabaseClient
): Promise<QueryResult<Experience[]>> {
  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as Experience[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminEducation(
  supabase: SupabaseClient
): Promise<QueryResult<Education[]>> {
  const { data, error } = await supabase
    .from("education")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as Education[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminAchievements(
  supabase: SupabaseClient
): Promise<QueryResult<Achievement[]>> {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as Achievement[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminResumes(
  supabase: SupabaseClient
): Promise<QueryResult<Resume[]>> {
  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as Resume[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminMessages(
  supabase: SupabaseClient,
  limit?: number
): Promise<QueryResult<ContactMessage[]>> {
  let query = supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as ContactMessage[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminSocialLinks(
  supabase: SupabaseClient
): Promise<QueryResult<SocialLink[]>> {
  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as SocialLink[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}

export async function getAdminSiteSettings(
  supabase: SupabaseClient
): Promise<QueryResult<Record<string, any>>> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value");

  if (error) return { data: {}, status: "error", error: error.message };
  const map: Record<string, any> = {};
  (data || []).forEach((row: any) => {
    map[row.key] = row.value;
  });
  return {
    data: map,
    status: data && data.length > 0 ? "ok" : "empty",
    error: null,
  };
}

export async function getAdminActivityLogs(
  supabase: SupabaseClient,
  limit = 100
): Promise<QueryResult<AdminActivityLog[]>> {
  const { data, error } = await supabase
    .from("admin_activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return { data: [], status: "error", error: error.message };
  const rows = (data as AdminActivityLog[]) || [];
  return { data: rows, status: rows.length > 0 ? "ok" : "empty", error: null };
}
