import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { CountUpStat } from "@/components/motion/CountUpStat";
import { SplitText } from "@/components/motion/PremiumFX";
import { getSkills, getSkillCategories } from "@/lib/db/queries";
import { Code2, Sparkles, Layers } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SkillsPage() {
  const [skills, categories] = await Promise.all([
    getSkills(),
    getSkillCategories(),
  ]);

  const skillsByCategory = categories
    .map((cat) => ({
      ...cat,
      skills: skills.filter(
        (s) => s.category_id === cat.id || s.category_name === cat.name
      ),
    }))
    .filter((cat) => cat.skills.length > 0);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] text-xs font-semibold">
              <Code2 className="w-3.5 h-3.5" />
              <span>Technical Capabilities</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
              <SplitText text="Technical Skills & Engineering Toolkit" mode="words" trigger="mount" delay={0.08} stagger={0.045} />
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed">
              A comprehensive, database-backed directory of my technical competencies across modern web engineering, relational architecture, and tooling.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="px-5 py-3 rounded-2xl elevated-card text-center">
              <span className="text-2xl font-black text-[#0066FF] block">
                <CountUpStat value={skills.length} />
              </span>
              <span className="text-[11px] font-mono text-muted">Skills</span>
            </div>
            <div className="px-5 py-3 rounded-2xl elevated-card text-center">
              <span className="text-2xl font-black text-[#00E5FF] block">
                <CountUpStat value={skillsByCategory.length} />
              </span>
              <span className="text-[11px] font-mono text-muted">Domains</span>
            </div>
          </div>
        </Reveal>

        {/* Grouped Skills Matrix */}
        {skillsByCategory.length > 0 ? (
          <div className="space-y-12">
            {skillsByCategory.map((category) => (
              <section key={category.id} className="space-y-5">
                <Reveal className="flex items-center gap-3 border-b border-border pb-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30 flex items-center justify-center font-bold text-xs">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {category.name}
                    </h2>
                    <span className="text-xs text-muted font-mono">
                      {category.skills.length}{" "}
                      {category.skills.length === 1 ? "competency" : "competencies"}
                    </span>
                  </div>
                </Reveal>

                <StaggerGrid
                  stagger={0.04}
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                >
                  {category.skills.map((skill) => (
                    <StaggerItem key={skill.id}>
                      <div className="p-4 rounded-xl elevated-card hover:-translate-y-0.5 flex items-center justify-between gap-3 group">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-background-alt border border-border flex items-center justify-center font-mono font-bold text-xs text-[#00E5FF] group-hover:bg-[#0066FF] group-hover:text-white group-hover:border-[#0066FF] transition-colors shrink-0">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-semibold text-foreground truncate">
                            {skill.name}
                          </span>
                        </div>

                        {skill.is_featured && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] shadow-[0_0_8px_#00E5FF] shrink-0"
                            title="Core featured skill"
                          />
                        )}
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center text-sm text-muted">
            No skills are enabled in the portfolio yet.
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
