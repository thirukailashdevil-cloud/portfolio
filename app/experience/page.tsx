import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Reveal, TimelineSpine } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/PremiumFX";
import { getExperiences } from "@/lib/db/queries";
import {
  Briefcase,
  Calendar,
  Building2,
  CheckCircle2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ExperiencePage() {
  const experiences = await getExperiences();

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <Reveal className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066FF]/15 border border-[#0066FF]/30 text-[#00E5FF] text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Career & Community</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
            <SplitText text="Professional Experience & Leadership" mode="words" trigger="mount" delay={0.08} stagger={0.05} />
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Hands-on software development internships, engineering initiatives, and collegiate leadership commanding technical teams.
          </p>
        </Reveal>

        {/* Scroll-linked Timeline */}
        {experiences.length > 0 ? (
          <TimelineSpine className="space-y-12">
            {experiences.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 0.08} className="relative group">
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-background border-2 border-[#00E5FF] group-hover:scale-125 group-hover:bg-[#0066FF] transition-all shadow-[0_0_12px_rgba(0,229,255,0.4)]" />

                <div className="p-6 sm:p-8 rounded-2xl elevated-card space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30">
                          {exp.employment_type}
                        </span>
                        {exp.is_current && (
                          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
                            Active Role
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-2">
                        {exp.position}
                      </h2>

                      <p className="text-sm font-semibold text-[#00E5FF] flex items-center gap-1.5 mt-1">
                        <Building2 className="w-4 h-4 text-[#0066FF]" />
                        <span>{exp.organization}</span>
                      </p>
                    </div>

                    <div className="text-xs font-mono text-muted flex items-center gap-1.5 self-start sm:self-auto bg-background-alt px-3 py-1.5 rounded-lg border border-border">
                      <Calendar className="w-3.5 h-3.5 text-[#0066FF]" />
                      <span>
                        {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed">
                    {exp.description}
                  </p>

                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted font-mono">
                        Core Responsibilities & Impact
                      </h4>
                      <div className="space-y-2">
                        {exp.responsibilities.map((resp, rIdx) => (
                          <div
                            key={rIdx}
                            className="flex items-start gap-2.5 text-sm text-foreground/80"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                            <span>{resp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </TimelineSpine>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center text-sm text-muted">
            No experience records published yet.
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
