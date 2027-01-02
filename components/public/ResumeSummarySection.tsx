"use client";

import React from "react";
import type { Profile, Education, Experience, Project, Skill, Resume } from "@/lib/db/types";
import { Reveal } from "@/components/motion/Reveal";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import {
  Download,
  GraduationCap,
  Briefcase,
  Layers,
  Code2,
  MapPin,
  Mail,
} from "lucide-react";

/**
 * Mirrors the video's "My Resume" section using 100% live Supabase records.
 */
export function ResumeSummarySection({
  profile,
  resume,
  education,
  experiences,
  projects,
  skills,
}: {
  profile: Profile;
  resume: Resume | null;
  education: Education[];
  experiences: Experience[];
  projects: Project[];
  skills: Skill[];
}) {
  return (
    <section id="resume" className="py-20 scroll-mt-20 lg:pr-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <Reveal className="text-center space-y-5">
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight text-violet-gradient">
            My Resume
          </h2>

          {resume?.file_url ? (
            <a
              href={resume.file_url}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-xs sm:text-sm shadow-[0_12px_30px_-10px_rgba(139,92,246,0.65)] hover:brightness-110 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume</span>
            </a>
          ) : (
            <TransitionLink
              href="/resume"
              transitionLabel="Resume"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-xs sm:text-sm shadow-[0_12px_30px_-10px_rgba(139,92,246,0.65)] hover:brightness-110 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>View Resume</span>
            </TransitionLink>
          )}
        </Reveal>

        {/* Centered Profile Header Card */}
        <Reveal delay={0.06}>
          <div className="rounded-2xl border border-border bg-card/85 p-7 sm:p-9 text-center space-y-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.45)]">
            <h3 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              {profile.full_name}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#00B8D4] dark:text-[#00E5FF]">
              {profile.title}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                {profile.location}
              </span>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#00E5FF] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#8B5CF6]" />
                {profile.email}
              </a>
            </div>
            <p className="text-xs sm:text-sm text-muted max-w-2xl mx-auto leading-relaxed pt-1">
              {profile.short_intro || profile.bio}
            </p>
          </div>
        </Reveal>

        {/* Stacked Resume Cards */}
        <div className="space-y-6">
          {/* Education */}
          {education.length > 0 && (
            <Reveal delay={0.08} className="space-y-3">
              <div className="flex items-center gap-2.5 text-foreground font-bold text-lg">
                <span className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#A855F7] flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <span>Education</span>
              </div>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-2xl border border-border bg-card/80 p-5 space-y-1"
                  >
                    <h4 className="font-bold text-sm sm:text-base text-foreground">
                      {edu.degree}
                    </h4>
                    <p className="text-xs text-muted">{edu.institution}</p>
                    {edu.department && (
                      <p className="text-xs text-muted/85">{edu.department}</p>
                    )}
                    <p className="text-[11px] font-mono text-[#00B8D4] dark:text-[#00E5FF] pt-0.5">
                      {edu.start_year} – {edu.graduation_year} • {edu.current_status}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          )}

          {/* Experience */}
          {experiences.length > 0 && (
            <Reveal delay={0.1} className="space-y-3">
              <div className="flex items-center gap-2.5 text-foreground font-bold text-lg">
                <span className="w-8 h-8 rounded-lg bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#3B82F6] flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </span>
                <span>Experience &amp; Leadership</span>
              </div>
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-border bg-card/80 p-5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-sm sm:text-base text-foreground">
                        {exp.position}
                      </h4>
                      <span className="text-[11px] font-mono text-muted">
                        {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#00B8D4] dark:text-[#00E5FF]">
                      {exp.organization} • {exp.employment_type}
                    </p>
                    <p className="text-xs text-muted leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <Reveal delay={0.12} className="space-y-3">
              <div className="flex items-center gap-2.5 text-foreground font-bold text-lg">
                <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/15 border border-[#00E5FF]/30 text-[#00E5FF] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </span>
                <span>Projects</span>
              </div>
              <ul className="rounded-2xl border border-border bg-card/80 p-5 space-y-2 text-xs sm:text-sm text-foreground/90 list-disc list-inside">
                {projects.map((p) => (
                  <li key={p.id}>
                    <TransitionLink
                      href={`/projects/${p.slug}`}
                      transitionLabel="Case Study"
                      className="font-semibold hover:text-[#00E5FF] transition-colors"
                    >
                      {p.title}
                    </TransitionLink>
                    <span className="text-muted"> — {p.short_description}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {/* Skills Pills */}
          {skills.length > 0 && (
            <Reveal delay={0.14} className="space-y-3">
              <div className="flex items-center gap-2.5 text-foreground font-bold text-lg">
                <span className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#A855F7] flex items-center justify-center">
                  <Code2 className="w-4 h-4" />
                </span>
                <span>Skills</span>
              </div>
              <div className="rounded-2xl border border-border bg-card/80 p-5 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-background-alt border border-border text-foreground/85"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
