import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { Magnetic } from "@/components/motion/PremiumFX";
import { CountUpStat } from "@/components/motion/CountUpStat";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Hero } from "@/components/public/Hero";
import { ProjectCard } from "@/components/public/ProjectCard";
import { CertificateModal } from "@/components/public/CertificateModal";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { resolveAboutContent } from "@/lib/branding";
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
  User,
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
    aboutRaw,
  ] = await Promise.all([
    getProfile(),
    getProjects({ featuredOnly: true, limit: 4 }),
    getSkills(true),
    getExperiences(),
    getAchievements(true),
    getSocialLinks(),
    getSiteSettings("hero"),
    getSiteSettings("sections"),
    getSiteSettings("about"),
  ]);

  const about = resolveAboutContent(aboutRaw, sectionsSettings?.about);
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

      {/* 1.5 Live Portfolio Telemetry Strip (real Supabase counts) */}
      <section className="border-t border-border bg-background-alt/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerGrid stagger={0.08} className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { label: "Featured Projects", value: featuredProjects.length },
              { label: "Core Skills", value: featuredSkills.length },
              { label: "Experience Roles", value: experiences.length },
              { label: "Honors & Awards", value: achievements.length },
            ].map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="p-5 rounded-2xl elevated-card text-center space-y-1">
                  <span className="text-3xl sm:text-4xl font-black text-[#00E5FF] tabular-nums block">
                    <CountUpStat value={stat.value} />
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted block">
                    {stat.label}
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 2. Dynamic About Me Teaser Band */}
      {show("about") && about.is_visible && (
        <section className="relative py-20 border-t border-border bg-background-alt">
          <div aria-hidden="true" className="absolute top-0 inset-x-0 h-px cyan-accent-line" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00E5FF] text-xs font-semibold">
                  <User className="w-3.5 h-3.5" />
                  <span>{sectionsSettings?.about?.title || about.headline || "About Me"}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                  {about.narrative_heading}
                </h2>
                <p className="text-muted text-sm sm:text-base leading-relaxed max-w-2xl">
                  {profile.bio}
                </p>
                {about.expertise_tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {about.expertise_tags.slice(0, 6).map((tag, idx) => (
                      <span
                        key={`${tag}-${idx}`}
                        className="px-3 py-1 text-xs font-mono rounded-lg bg-card border border-border text-foreground/85"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="pt-2">
                  <TransitionLink
                    href="/about"
                    transitionLabel="About Me"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#00E5FF] hover:text-white transition-colors group"
                  >
                    <span className="animated-underline">Read Full Story</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </TransitionLink>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
                {about.highlights.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl elevated-card flex items-center gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-foreground block truncate">
                        {item.label}
                      </span>
                      {item.detail && (
                        <span className="text-xs font-mono text-muted block truncate">
                          {item.detail}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 3. Featured Projects Section */}
      {show("featured_projects") && (
        <section
          id="featured-projects"
          className="relative py-20 border-t border-border bg-background scroll-mt-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00E5FF] text-xs font-semibold mb-3">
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

              <TransitionLink
                href="/projects"
                transitionLabel="Projects"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00E5FF] hover:text-white transition-colors group self-start md:self-auto"
              >
                <span className="animated-underline">Explore All Projects</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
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
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center text-sm text-muted">
                No featured projects published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Technical Skills Preview */}
      {show("skills") && (
        <section className="relative py-20 border-t border-border bg-background-alt">
          <div aria-hidden="true" className="absolute top-0 inset-x-0 h-px cyan-accent-line" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center max-w-2xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] text-xs font-semibold mb-3">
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
                    <div className="group p-4 rounded-xl elevated-card hover:-translate-y-0.5 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 flex items-center justify-center font-mono font-bold text-xs shrink-0 group-hover:bg-[#0066FF] group-hover:text-white transition-colors">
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
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted">
                No featured skills configured yet.
              </div>
            )}

            <Reveal delay={0.15} className="text-center mt-10">
              <TransitionLink
                href="/skills"
                transitionLabel="Skills"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-all group"
              >
                <span>View Complete Skills Matrix</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </Reveal>
          </div>
        </section>
      )}

      {/* 5. Experience & Leadership Highlight */}
      {show("experience") && (
        <section className="py-20 border-t border-border bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00E5FF] text-xs font-semibold mb-3">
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

              <TransitionLink
                href="/experience"
                transitionLabel="Experience"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00E5FF] hover:text-white transition-colors group self-start md:self-auto"
              >
                <span className="animated-underline">View Full Timeline</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
            </Reveal>

            {experiences.length > 0 ? (
              <StaggerGrid stagger={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {experiences.map((exp) => (
                  <StaggerItem key={exp.id} className="h-full">
                    <div className="h-full p-6 rounded-2xl elevated-card space-y-4 hover:-translate-y-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30">
                              {exp.employment_type}
                            </span>
                            <h3 className="text-lg font-bold text-foreground mt-2">
                              {exp.position}
                            </h3>
                            <p className="text-xs font-semibold text-[#00E5FF] flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-3.5 h-3.5 text-[#0066FF]" />
                              <span>{exp.organization}</span>
                            </p>
                          </div>
                          <div className="text-xs font-mono text-muted flex items-center gap-1 shrink-0">
                            <Calendar className="w-3.5 h-3.5 text-[#0066FF]" />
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
                            <li key={idx} className="flex items-start gap-2 text-xs text-foreground/85">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#00E5FF] shrink-0 mt-0.5" />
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
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted">
                No experience entries published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Discipline & Achievements Highlight */}
      {show("achievements") && (
        <section className="relative py-20 border-t border-border bg-background-alt">
          <div aria-hidden="true" className="absolute top-0 inset-x-0 h-px cyan-accent-line" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] text-xs font-semibold mb-3">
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

              <TransitionLink
                href="/achievements"
                transitionLabel="Achievements"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00E5FF] hover:text-white transition-colors group self-start md:self-auto"
              >
                <span className="animated-underline">Explore All Accolades</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </TransitionLink>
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
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted">
                No featured achievements published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. Call to Action Banner */}
      {show("contact_cta") && (
        <section className="py-16 border-t border-border bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="relative rounded-3xl border border-[#0066FF]/40 bg-gradient-to-br from-[#0066FF]/15 via-[#0D1117] to-black p-8 sm:p-14 text-center space-y-6 overflow-hidden shadow-[0_30px_90px_-30px_rgba(0,102,255,0.45)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px cyan-accent-line"
                />
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-semibold border border-[#00E5FF]/30">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Ready for High-Impact Contributions</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight max-w-2xl mx-auto">
                  {sectionsSettings?.contact_cta?.title ||
                    "Looking for a disciplined full-stack developer who delivers?"}
                </h2>

                <p className="text-[#8B949E] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                  {sectionsSettings?.contact_cta?.subtitle ||
                    "Whether you have an internship position, full-time role, or collaborative engineering venture, I'm ready to bring focus and clean code to your team."}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Magnetic strength={0.2}>
                    <TransitionLink
                      href="/contact"
                      transitionLabel="Contact"
                      className="inline-block px-6 py-3 rounded-xl btn-electric font-semibold text-sm hover:-translate-y-0.5 active:translate-y-0"
                    >
                      Start a Conversation
                    </TransitionLink>
                  </Magnetic>
                  <Magnetic strength={0.18}>
                    <TransitionLink
                      href="/resume"
                      transitionLabel="Resume"
                      className="inline-block px-6 py-3 rounded-xl border border-white/15 bg-black/50 text-white font-semibold text-sm hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-md"
                    >
                      Download Resume (PDF)
                    </TransitionLink>
                  </Magnetic>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
