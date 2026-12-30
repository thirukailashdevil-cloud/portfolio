import React from "react";
import Link from "next/link";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Reveal, StaggerGrid, StaggerItem, TimelineSpine } from "@/components/motion/Reveal";
import { getProfile, getEducation } from "@/lib/db/queries";
import {
  GraduationCap,
  ShieldCheck,
  Target,
  Flame,
  Calendar,
  Building2,
  CheckCircle,
  ArrowRight,
  Code2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [profile, educationList] = await Promise.all([
    getProfile(),
    getEducation(),
  ]);

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header Title */}
        <Reveal className="space-y-4 text-center sm:text-left border-b border-border pb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Personal Brand & Philosophy</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
            About Me
          </h1>
          <p className="text-lg text-muted max-w-2xl font-mono">
            "{profile.brand_statement}" — The union of martial arts rigor and software engineering excellence.
          </p>
        </Reveal>

        {/* Narrative & Bio Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <Reveal className="md:col-span-2 space-y-6 text-foreground/90 leading-relaxed text-base">
            <h2 className="text-2xl font-bold text-foreground">
              Engineering with Focus and Intent
            </h2>
            <p>{profile.bio}</p>
            <p>
              I am <span className="font-semibold text-primary">{profile.full_name}</span>, based in{" "}
              <strong className="text-foreground">{profile.location}</strong>. Beyond the terminal, I am a{" "}
              <strong className="text-foreground">1st Dan Black Belt</strong> in International Shorin-Ryu Karate and a two-time State Championship Winner. The daily discipline required to perfect complex Katas and withstand tactical sparring directly translates into the way I write code: clean, structured, thoroughly tested, and resilient against edge cases.
            </p>
            <p>
              Whether architecting full-stack web applications with Next.js and Supabase, optimizing relational database schemas, or designing responsive interfaces with Tailwind CSS, I approach every engineering sprint with relentless perseverance and an eagerness to master modern tools.
            </p>
          </Reveal>

          {/* Quick Stat / Highlights Card */}
          <Reveal delay={0.12} className="space-y-6">
            <div className="rounded-2xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted font-mono">
                Key Attributes
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>1st Dan Black Belt</strong> (Shorin-Ryu Karate)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>President</strong>, BCA Coding Club</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Two-time</strong> State Champion</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>BCA Expected Graduation: <strong>2027</strong></span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-6 space-y-2">
              <span className="text-xs font-mono font-semibold text-sky-500 dark:text-sky-400 uppercase">
                Location
              </span>
              <p className="text-sm font-medium text-foreground">
                {profile.location}
              </p>
              <p className="text-xs text-muted">
                Open to local roles, internships, and remote global engineering teams.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Education Timeline */}
        <div className="space-y-8 border-t border-border pt-12">
          <Reveal className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Formal Education
              </h2>
              <p className="text-xs text-muted font-mono">
                Academic foundation and computer science fundamentals
              </p>
            </div>
          </Reveal>

          {educationList.length > 0 ? (
            <TimelineSpine className="space-y-8">
              {educationList.map((edu, idx) => (
                <Reveal key={edu.id} delay={idx * 0.08} className="relative group">
                  <div className="absolute -left-[31px] sm:-left-[39px] top-6 w-4 h-4 rounded-full bg-background border-2 border-primary group-hover:scale-125 group-hover:bg-primary transition-all shadow-sm" />
                  <div className="p-6 sm:p-8 rounded-2xl border border-border bg-card/60 backdrop-blur-md space-y-3 hover:border-primary/40 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                          {edu.current_status || "In Progress"}
                        </span>
                        <h3 className="text-xl font-bold text-foreground mt-2">
                          {edu.degree}
                        </h3>
                        <p className="text-sm font-medium text-primary flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-4 h-4" />
                          <span>{edu.institution}</span>
                        </p>
                      </div>

                      <div className="text-xs font-mono text-muted flex items-center gap-1 self-start sm:self-auto">
                        <Calendar className="w-4 h-4" />
                        <span>{edu.start_year} – {edu.graduation_year}</span>
                      </div>
                    </div>

                    {edu.description && (
                      <p className="text-sm text-muted leading-relaxed pt-2">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </TimelineSpine>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted">
              No education entries published yet.
            </div>
          )}
        </div>

        {/* Core Pillars / Strengths */}
        <div className="space-y-8 border-t border-border pt-12">
          <Reveal>
            <h2 className="text-2xl font-bold text-foreground">
              Core Engineering Pillars
            </h2>
            <p className="text-xs text-muted font-mono mt-1">
              Guiding standards embedded in every software initiative
            </p>
          </Reveal>

          <StaggerGrid stagger={0.08} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <StaggerItem>
              <div className="h-full p-6 rounded-2xl border border-border bg-card/40 hover:border-primary/40 hover:-translate-y-1 transition-all duration-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold">
                  <Code2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-foreground">
                  Clean Architecture
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Emphasis on modular code, strong TypeScript typing, robust data contracts, and separation of concerns.
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full p-6 rounded-2xl border border-border bg-card/40 hover:border-emerald-500/40 hover:-translate-y-1 transition-all duration-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                  <Flame className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-foreground">
                  Martial Discipline
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Steadfast consistency, meticulous attention to detail, and calm composure when resolving complex bugs.
                </p>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full p-6 rounded-2xl border border-border bg-card/40 hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-200 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-foreground">
                  Continuous Growth
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Relentless curiosity to explore modern frameworks, performance patterns, and collaborative leadership.
                </p>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>

        {/* CTA */}
        <Reveal className="pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-foreground text-lg">Interested in working together?</h3>
            <p className="text-xs text-muted">Let's discuss how I can contribute to your project or team.</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shadow-sm transition-all hover:-translate-y-0.5 group"
          >
            <span>Reach Out Directly</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </PublicLayout>
  );
}
