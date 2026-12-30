import React from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Hero } from "@/components/public/Hero";
import { ProjectCard } from "@/components/public/ProjectCard";
import { CertificateModal } from "@/components/public/CertificateModal";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import {
  getProfile,
  getProjects,
  getSkills,
  getExperiences,
  getAchievements,
  getSocialLinks,
  getSiteSettings,
} from "@/lib/db/queries";
import {
  ArrowRight,
  Code2,
  Briefcase,
  Award,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Building2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    profile,
    featuredProjects,
    featuredSkills,
    experiences,
    achievements,
    socialLinks,
    heroSettings,
    sectionsSettings,
  ] = await Promise.all([
    getProfile(),
    getProjects({ featuredOnly: true, limit: 4 }),
    getSkills(true),
    getExperiences(),
    getAchievements(true),
    getSocialLinks(),
    getSiteSettings("hero"),
    getSiteSettings("sections"),
  ]);

  const show = (key: string) => sectionsSettings?.[key]?.enabled !== false;

  return (
    <PublicLayout>
      {/* 1. Hero Section */}
      {show("hero") && (
        <Hero
          profile={profile}
          heroSettings={heroSettings}
          socialLinks={socialLinks}
        />
      )}

      {/* 2. Featured Projects Section */}
      {show("featured_projects") && (
        <section
          id="featured-projects"
          className="py-20 border-t border-border/60 bg-muted-background/30 scroll-mt-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-500 text-xs font-semibold mb-3">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Featured Engineering</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                  {sectionsSettings?.featured_projects?.title || "Selected Projects"}
                </h2>
                <p className="text-muted text-sm sm:text-base mt-2 max-w-xl">
                  {sectionsSettings?.featured_projects?.subtitle ||
                    "Real-world web platforms, digital systems, and full-stack solutions built with modern architecture."}
                </p>
              </div>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover group self-start md:self-auto"
              >
                <span className="animated-underline">Explore All Projects</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            {featuredProjects.length > 0 ? (
              <StaggerGrid
                stagger={0.08}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {featuredProjects.map((project) => (
                  <StaggerItem key={project.id} className="h-full">
                    <ProjectCard project={project} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted">
                No featured projects published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Technical Skills Preview */}
      {show("skills") && (
        <section className="py-20 border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-semibold mb-3">
                <Code2 className="w-3.5 h-3.5" />
                <span>Core Stack</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                {sectionsSettings?.skills?.title || "Technical Proficiencies"}
              </h2>
              <p className="text-muted text-sm sm:text-base mt-2">
                {sectionsSettings?.skills?.subtitle ||
                  "A disciplined, production-tested toolkit covering full-stack web engineering, databases, and UI systems."}
              </p>
            </Reveal>

            {featuredSkills.length > 0 ? (
              <StaggerGrid
                stagger={0.04}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
              >
                {featuredSkills.map((skill) => (
                  <StaggerItem key={skill.id}>
                    <div className="group p-4 rounded-xl border border-border bg-card/60 backdrop-blur-md hover:border-primary/50 hover:bg-card hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center font-mono font-bold text-xs shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-sm font-semibold text-foreground truncate">
                          {skill.name}
                        </h4>
                        <span className="text-[11px] text-muted truncate block">
                          {skill.category_name || "Development"}
                        </span>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
                No featured skills configured yet.
              </div>
            )}

            <Reveal delay={0.15} className="text-center mt-10">
              <Link
                href="/skills"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted-background hover:border-primary/40 transition-all group"
              >
                <span>View Complete Skills Matrix</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* 4. Experience & Leadership Highlight */}
      {show("experience") && (
        <section className="py-20 border-t border-border bg-muted-background/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-500 text-xs font-semibold mb-3">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Career Milestones</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                  {sectionsSettings?.experience?.title || "Experience & Leadership"}
                </h2>
                <p className="text-muted text-sm sm:text-base mt-2 max-w-xl">
                  {sectionsSettings?.experience?.subtitle ||
                    "Industry internship experience and collegiate leadership driving technical development."}
                </p>
              </div>

              <Link
                href="/experience"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover group self-start md:self-auto"
              >
                <span className="animated-underline">View Full Timeline</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            {experiences.length > 0 ? (
              <StaggerGrid stagger={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {experiences.map((exp) => (
                  <StaggerItem key={exp.id} className="h-full">
                    <div className="h-full p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-md space-y-4 hover:border-primary/40 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-500/10 text-sky-500 dark:text-sky-400 border border-sky-500/20">
                              {exp.employment_type}
                            </span>
                            <h3 className="text-lg font-bold text-foreground mt-2">
                              {exp.position}
                            </h3>
                            <p className="text-xs font-semibold text-primary flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>{exp.organization}</span>
                            </p>
                          </div>
                          <div className="text-xs font-mono text-muted flex items-center gap-1 shrink-0">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>
                              {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-muted leading-relaxed line-clamp-3">
                          {exp.description}
                        </p>
                      </div>

                      {exp.responsibilities.length > 0 && (
                        <ul className="space-y-1.5 pt-3 border-t border-border">
                          {exp.responsibilities.slice(0, 2).map((resp, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-foreground/80">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{resp}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
                No experience entries published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Discipline & Achievements Highlight */}
      {show("achievements") && (
        <section className="py-20 border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold mb-3">
                  <Award className="w-3.5 h-3.5" />
                  <span>Martial Arts & Accolades</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                  {sectionsSettings?.achievements?.title || "Discipline Beyond Code"}
                </h2>
                <p className="text-muted text-sm sm:text-base mt-2 max-w-xl">
                  {sectionsSettings?.achievements?.subtitle ||
                    "The mental resilience, focus, and precision developed on the tatami translated directly into software engineering."}
                </p>
              </div>

              <Link
                href="/achievements"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover group self-start md:self-auto"
              >
                <span className="animated-underline">Explore All Accolades</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>

            {achievements.length > 0 ? (
              <StaggerGrid stagger={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {achievements.map((ach) => (
                  <StaggerItem key={ach.id} className="h-full">
                    <CertificateModal achievement={ach} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
                No featured achievements published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Call to Action Banner */}
      {show("contact_cta") && (
        <section className="py-16 border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="relative rounded-3xl border border-sky-500/30 bg-gradient-to-r from-sky-950/60 via-slate-900 to-emerald-950/60 p-8 sm:p-12 text-center space-y-6 overflow-hidden shadow-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold border border-sky-500/30">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Ready for High-Impact Contributions</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight max-w-2xl mx-auto">
                  {sectionsSettings?.contact_cta?.title ||
                    "Looking for a disciplined full-stack developer who delivers?"}
                </h2>

                <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                  {sectionsSettings?.contact_cta?.subtitle ||
                    "Whether you have an internship position, full-time role, or collaborative engineering venture, I'm ready to bring focus and clean code to your team."}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    href="/contact"
                    className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary-hover shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    Start a Conversation
                  </Link>
                  <Link
                    href="/resume"
                    className="px-6 py-3 rounded-xl border border-white/20 bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-md"
                  >
                    Download Resume (PDF)
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
