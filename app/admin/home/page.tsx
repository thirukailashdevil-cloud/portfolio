import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import { getAdminProfile, getAdminSiteSettings } from "@/lib/db/admin-queries";
import { HomeEditor } from "@/components/admin/HomeEditor";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { BRAND_NAME } from "@/lib/branding";
import type { HomePagePayload } from "@/lib/actions/home";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const { supabase } = await requireAdminOrRedirect();

  const [profileRes, settingsRes] = await Promise.all([
    getAdminProfile(supabase),
    getAdminSiteSettings(supabase),
  ]);

  const errorMessage =
    profileRes.status === "error"
      ? profileRes.error
      : settingsRes.status === "error"
      ? settingsRes.error
      : null;

  const profile = profileRes.data;
  const hero = (settingsRes.data?.hero || {}) as Record<string, any>;
  const heroSection = (settingsRes.data?.sections?.hero || {}) as Record<string, any>;
  const aboutTags = Array.isArray(settingsRes.data?.about?.expertise_tags)
    ? settingsRes.data.about.expertise_tags
    : [];

  const initialData: HomePagePayload = {
    greeting: typeof hero.greeting === "string" && hero.greeting.trim() ? hero.greeting : "Hi! I'm",
    title: typeof hero.title === "string" && hero.title.trim() ? hero.title : profile?.full_name || BRAND_NAME,
    highlighted_phrase:
      typeof hero.highlighted_phrase === "string" && hero.highlighted_phrase.trim()
        ? hero.highlighted_phrase
        : profile?.title || "Full-Stack Developer | BCA Student",
    subtitle:
      typeof hero.subtitle === "string" && hero.subtitle.trim()
        ? hero.subtitle
        : profile?.short_intro || "",
    eyebrow:
      typeof hero.eyebrow === "string" && hero.eyebrow.trim()
        ? hero.eyebrow
        : profile?.brand_statement || "DISCIPLINE BEYOND CODE",
    hero_badge: profile?.hero_badge || "Available for Opportunities",
    avatar_url: profile?.avatar_url || null,
    location: profile?.location || "Chennai, Tamil Nadu, India",
    email: profile?.email || "thirukailashdevil@gmail.com",
    expertise_label:
      typeof hero.expertise_label === "string" && hero.expertise_label.trim()
        ? hero.expertise_label
        : "Full-Stack, Problem Solving",
    hero_tags: Array.isArray(hero.hero_tags) ? hero.hero_tags : aboutTags,
    connect_label:
      typeof hero.connect_label === "string" && hero.connect_label.trim()
        ? hero.connect_label
        : "Connect with me",
    doing_label:
      typeof hero.doing_label === "string" && hero.doing_label.trim()
        ? hero.doing_label
        : "See what I'm doing",
    cta_projects_label: hero.cta_projects_label || "View Projects",
    cta_resume_label: hero.cta_resume_label || "Download Resume",
    cta_contact_label: hero.cta_contact_label || "Get in Touch",
    is_visible: typeof heroSection.enabled === "boolean" ? heroSection.enabled : true,
    display_order:
      typeof heroSection.order === "number" && Number.isFinite(heroSection.order)
        ? heroSection.order
        : 1,
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-black text-foreground">
          Home Page &amp; Hero Editor
        </h2>
        <p className="text-xs text-muted">
          Edit the website logo, greeting, gradient name, role subtitle, hero pills, info cards, hero portrait, and visibility independently from About Me.
        </p>
      </div>

      {errorMessage ? (
        <AdminErrorState title="Unable to load Home Page settings" message={errorMessage} />
      ) : (
        <HomeEditor initialData={initialData} />
      )}
    </div>
  );
}
