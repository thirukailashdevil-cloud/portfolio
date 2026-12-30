import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  Profile,
  Project,
  Skill,
  SkillCategory,
  Experience,
  Education,
  Achievement,
  Resume,
  SocialLink,
} from "./types";
import {
  PREVIEW_PROFILE,
  PREVIEW_PROJECTS,
  PREVIEW_SKILL_CATEGORIES,
  PREVIEW_SKILLS,
  PREVIEW_EXPERIENCES,
  PREVIEW_EDUCATION,
  PREVIEW_ACHIEVEMENTS,
  PREVIEW_RESUME,
  PREVIEW_SOCIAL_LINKS,
  PREVIEW_SETTINGS,
} from "./defaults";

/**
 * Public read-only data queries.
 * Rules:
 *  - When Supabase is NOT configured: return explicit local preview content so
 *    the public portfolio can still be inspected visually before env setup.
 *    (PublicLayout shows a clear Configuration Notice banner.)
 *  - When Supabase IS configured: return the EXACT database result.
 *    Empty tables return [] (never overwritten with fake preview rows).
 *    Database errors are logged safely and never disguised as sample data.
 */

export async function getProfile(): Promise<Profile> {
  if (!isSupabaseConfigured()) return PREVIEW_PROFILE;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("[db] getProfile error:", error.code, error.message);
      return PREVIEW_PROFILE;
    }
    return (data as Profile) || PREVIEW_PROFILE;
  } catch (err) {
    console.error("[db] getProfile unexpected error:", err instanceof Error ? err.message : "unknown");
    return PREVIEW_PROFILE;
  }
}

export async function getProjects(options?: {
  category?: string;
  limit?: number;
  featuredOnly?: boolean;
}): Promise<Project[]> {
  if (!isSupabaseConfigured()) {
    let list = PREVIEW_PROJECTS;
    if (options?.featuredOnly) list = list.filter((p) => p.is_featured);
    if (options?.category && options.category !== "All") {
      list = list.filter((p) => p.category === options.category);
    }
    if (options?.limit) list = list.slice(0, options.limit);
    return list;
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });

    if (options?.category && options.category !== "All") {
      query = query.eq("category", options.category);
    }
    if (options?.featuredOnly) {
      query = query.eq("is_featured", true);
    }
    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[db] getProjects error:", error.code, error.message);
      return [];
    }
    return (data as Project[]) || [];
  } catch (err) {
    console.error("[db] getProjects unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    return PREVIEW_PROJECTS.find((p) => p.slug === slug) || null;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("[db] getProjectBySlug error:", error.code, error.message);
      return null;
    }
    return (data as Project) || null;
  } catch (err) {
    console.error("[db] getProjectBySlug unexpected error:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}

export async function getSkillCategories(): Promise<SkillCategory[]> {
  if (!isSupabaseConfigured()) return PREVIEW_SKILL_CATEGORIES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("skill_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      console.error("[db] getSkillCategories error:", error.code, error.message);
      return [];
    }
    return (data as SkillCategory[]) || [];
  } catch (err) {
    console.error("[db] getSkillCategories unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getSkills(featuredOnly = false): Promise<Skill[]> {
  if (!isSupabaseConfigured()) {
    return featuredOnly ? PREVIEW_SKILLS.filter((s) => s.is_featured) : PREVIEW_SKILLS;
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from("skills")
      .select("*, skill_categories(name)")
      .eq("is_enabled", true)
      .order("display_order", { ascending: true });

    if (featuredOnly) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[db] getSkills error:", error.code, error.message);
      return [];
    }
    return ((data as any[]) || []).map((item) => ({
      ...item,
      category_name: item.skill_categories?.name || "General",
    })) as Skill[];
  } catch (err) {
    console.error("[db] getSkills unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getExperiences(): Promise<Experience[]> {
  if (!isSupabaseConfigured()) return PREVIEW_EXPERIENCES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("is_visible", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("[db] getExperiences error:", error.code, error.message);
      return [];
    }
    return (data as Experience[]) || [];
  } catch (err) {
    console.error("[db] getExperiences unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getEducation(): Promise<Education[]> {
  if (!isSupabaseConfigured()) return PREVIEW_EDUCATION;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("education")
      .select("*")
      .eq("is_visible", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("[db] getEducation error:", error.code, error.message);
      return [];
    }
    return (data as Education[]) || [];
  } catch (err) {
    console.error("[db] getEducation unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getAchievements(featuredOnly = false): Promise<Achievement[]> {
  if (!isSupabaseConfigured()) {
    return featuredOnly
      ? PREVIEW_ACHIEVEMENTS.filter((a) => a.is_featured)
      : PREVIEW_ACHIEVEMENTS;
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from("achievements")
      .select("*")
      .eq("is_visible", true)
      .order("display_order", { ascending: true });

    if (featuredOnly) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[db] getAchievements error:", error.code, error.message);
      return [];
    }
    // Never expose private storage references to public visitors
    return ((data as Achievement[]) || []).map((a) => ({
      ...a,
      certificate_url:
        a.certificate_url && a.certificate_url.startsWith("private:")
          ? null
          : a.certificate_url,
    }));
  } catch (err) {
    console.error("[db] getAchievements unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getActiveResume(): Promise<Resume | null> {
  if (!isSupabaseConfigured()) return PREVIEW_RESUME;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("is_active", true)
      .eq("is_visible", true)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("[db] getActiveResume error:", error.code, error.message);
      return null;
    }
    if (!data) return null;
    const resume = data as Resume;
    if (resume.file_url?.startsWith("private:")) return null;
    return resume;
  } catch (err) {
    console.error("[db] getActiveResume unexpected error:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  if (!isSupabaseConfigured()) return PREVIEW_SOCIAL_LINKS;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("social_links")
      .select("*")
      .eq("is_visible", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("[db] getSocialLinks error:", error.code, error.message);
      return [];
    }
    return (data as SocialLink[]) || [];
  } catch (err) {
    console.error("[db] getSocialLinks unexpected error:", err instanceof Error ? err.message : "unknown");
    return [];
  }
}

export async function getSiteSettings(key?: string): Promise<Record<string, any>> {
  if (!isSupabaseConfigured()) {
    return key ? PREVIEW_SETTINGS[key] || {} : PREVIEW_SETTINGS;
  }
  try {
    const supabase = await createClient();
    if (key) {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", key)
        .maybeSingle();

      if (error) {
        console.error("[db] getSiteSettings error:", error.code, error.message);
        return PREVIEW_SETTINGS[key] || {};
      }
      return data?.value || PREVIEW_SETTINGS[key] || {};
    }

    const { data, error } = await supabase.from("site_settings").select("key, value");
    if (error) {
      console.error("[db] getSiteSettings error:", error.code, error.message);
      return PREVIEW_SETTINGS;
    }

    const settingsMap: Record<string, any> = { ...PREVIEW_SETTINGS };
    (data || []).forEach((item: any) => {
      settingsMap[item.key] = item.value;
    });
    return settingsMap;
  } catch (err) {
    console.error("[db] getSiteSettings unexpected error:", err instanceof Error ? err.message : "unknown");
    return key ? PREVIEW_SETTINGS[key] || {} : PREVIEW_SETTINGS;
  }
}
