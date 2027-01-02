import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Hero } from "@/components/public/Hero";
import { AboutShowcase } from "@/components/public/AboutShowcase";
import { ProjectCard } from "@/components/public/ProjectCard";
import { GalleryBanner } from "@/components/public/GalleryBanner";
import { SkillsMatrixSection } from "@/components/public/SkillsMatrixSection";
import { ResumeSummarySection } from "@/components/public/ResumeSummarySection";
import { CertificatesShowcase } from "@/components/public/CertificatesShowcase";
import { HighlightsShowcase } from "@/components/public/HighlightsShowcase";
import { ContactSection } from "@/components/public/ContactSection";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { resolveAboutContent, resolveGallerySettings } from "@/lib/branding";
import {
  getProfile,
  getProjects,
  getSkills,
  getSkillCategories,
  getExperiences,
  getEducation,
  getAchievements,
  getActiveResume,
  getSocialLinks,
  getSiteSettings,
} from "@/lib/db/queries";
import { Rocket, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    profile,
    projects,
    skills,
    categories,
    experiences,
    education,
    achievements,
    activeResume,
    socialLinks,
    heroSettings,
    sectionsSettings,
    aboutRaw,
    galleryRaw,
  ] = await Promise.all([
    getProfile(),
    getProjects(),
    getSkills(),
    getSkillCategories(),
    getExperiences(),
    getEducation(),
    getAchievements(),
    getActiveResume(),
    getSocialLinks(),
    getSiteSettings("hero"),
    getSiteSettings("sections"),
    getSiteSettings("about"),
    getSiteSettings("gallery"),
  ]);

  const about = resolveAboutContent(aboutRaw, sectionsSettings?.about);
  const gallery = resolveGallerySettings(galleryRaw, sectionsSettings?.gallery);
  const show = (key: string) => sectionsSettings?.[key]?.enabled !== false;
  const orderOf = (key: string, fallback: number) => {
    const raw = sectionsSettings?.[key]?.order;
    return typeof raw === "number" && Number.isFinite(raw) ? raw : fallback;
  };

  // Curated media count for the Gallery teaser banner
  const galleryCover =
    gallery.cover_image_url ||
    projects.find((p) => p.cover_image_url)?.cover_image_url ||
    profile.avatar_url ||
    null;
  const totalGalleryImages =
    projects.reduce(
      (acc, p) =>
        acc +
        (p.cover_image_url ? 1 : 0) +
        (p.gallery_images || []).filter((g) => g && g !== p.cover_image_url).length,
      0
    ) +
    achievements.filter(
      (a) =>
        a.certificate_url &&
        !a.certificate_url.startsWith("private:") &&
        !a.certificate_url.toLowerCase().endsWith(".pdf")
    ).length +
    (profile.avatar_url ? 1 : 0);

  const orderedSections: Array<{ key: string; order: number; node: React.ReactNode }> = [];

  if (show("hero")) {
    orderedSections.push({
      key: "hero",
      order: orderOf("hero", 1),
      node: (
        <Hero
          key="hero"
          profile={profile}
          heroSettings={heroSettings}
          socialLinks={socialLinks}
          roleTags={about.expertise_tags}
        />
      ),
    });
  }

  if (show("about") && about.is_visible) {
    orderedSections.push({
      key: "about",
      order: orderOf("about", 2),
      node: (
        <AboutShowcase
          key="about"
          profile={profile}
          about={about}
          stats={{
            projects: projects.length,
            skills: skills.length,
            experiences: experiences.length,
            achievements: achievements.length,
          }}
        />
      ),
    });
  }

  if (show("featured_projects")) {
    orderedSections.push({
      key: "featured_projects",
      order: orderOf("featured_projects", 3),
      node: (
        <section key="featured_projects" id="projects" className="py-20 scroll-mt-20 lg:pr-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight flex items-center gap-3">
                  <Rocket className="w-8 h-8 text-[#00E5FF] shrink-0" />
                  <span>
                    <span className="text-foreground">My </span>
                    <span className="text-cyan-gradient">Projects</span>
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-muted max-w-xl">
                  {sectionsSettings?.featured_projects?.subtitle ||
                    "A collection of my major works — blending clean engineering with practical design."}
                </p>
              </div>
              <TransitionLink
                href="/projects"
                transitionLabel="Projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00B8D4] dark:text-[#00E5FF] hover:underline self-start sm:self-auto group"
              >
                <span>View All Projects</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </Reveal>

            {projects.length > 0 ? (
              <StaggerGrid
                stagger={0.07}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
              >
                {projects.map((project) => (
                  <StaggerItem key={project.id} className="h-full">
                    <ProjectCard project={project} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted">
                No projects published yet.
              </div>
            )}
          </div>
        </section>
      ),
    });

    // Gallery Teaser Banner (independently configurable in /admin/gallery!)
    if (gallery.is_visible) {
      orderedSections.push({
        key: "gallery",
        order: gallery.display_order,
        node: (
          <GalleryBanner
            key="gallery"
            coverImage={galleryCover}
            totalPhotos={totalGalleryImages}
            headingPrefix={gallery.heading_prefix}
            headingAccent={gallery.heading_accent}
            bannerTitle={gallery.banner_title}
            buttonLabel={gallery.button_label}
          />
        ),
      });
    }
  }

  if (show("skills")) {
    orderedSections.push({
      key: "skills",
      order: orderOf("skills", 4),
      node: (
        <SkillsMatrixSection
          key="skills"
          skills={skills}
          categories={categories}
          title={sectionsSettings?.skills?.title || "My Skills"}
          subtitle={
            sectionsSettings?.skills?.subtitle ||
            "Technical expertise blended with creativity — explore my core competencies below."
          }
        />
      ),
    });
  }

  // Resume Summary Section (matching video sequence: Skills -> Resume -> Certificates -> Experience -> Contact)
  orderedSections.push({
    key: "resume",
    order: orderOf("skills", 4) + 0.2,
    node: (
      <ResumeSummarySection
        key="resume"
        profile={profile}
        resume={activeResume}
        education={education}
        experiences={experiences}
        projects={projects}
        skills={skills}
      />
    ),
  });

  if (show("achievements")) {
    orderedSections.push({
      key: "achievements",
      order: orderOf("achievements", 5),
      node: <CertificatesShowcase key="achievements" achievements={achievements} />,
    });
  }

  if (show("experience")) {
    orderedSections.push({
      key: "experience",
      order: orderOf("experience", 6),
      node: <HighlightsShowcase key="experience" experiences={experiences} />,
    });
  }

  if (show("contact_cta")) {
    orderedSections.push({
      key: "contact_cta",
      order: orderOf("contact_cta", 7),
      node: (
        <ContactSection
          key="contact_cta"
          profile={profile}
          socialLinks={socialLinks}
        />
      ),
    });
  }

  // Default video order: Hero -> About -> Projects -> Gallery -> Skills -> Resume -> Experience -> Certificates -> Contact
  // Respects custom numeric order set in Admin Website Settings if customized!
  orderedSections.sort((a, b) => a.order - b.order);

  return <PublicLayout flushTop={true}>{orderedSections.map((s) => s.node)}</PublicLayout>;
}
