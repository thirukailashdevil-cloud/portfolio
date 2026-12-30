import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { CertificateModal } from "@/components/public/CertificateModal";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { getAchievements } from "@/lib/db/queries";
import { Award, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const achievements = await getAchievements();

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <Reveal className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Honors & Discipline</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
            Achievements & Accolades
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Martial arts discipline, competitive tournaments, and leadership milestones. Click on any achievement card to inspect the credential details and certificate overview.
          </p>
        </Reveal>

        {/* Brand Banner */}
        <Reveal delay={0.08}>
          <div className="p-6 sm:p-8 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-sky-950/60 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Personal Brand</span>
              </div>
              <h3 className="text-2xl font-black text-white">
                "Discipline Beyond Code"
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Years of martial training in International Shorin-Ryu Karate forge the mental fortitude, sharp focus, and unyielding patience applied to modern full-stack development.
              </p>
            </div>
            <div className="shrink-0 px-5 py-3 rounded-2xl bg-slate-950/80 border border-emerald-500/40 text-center">
              <span className="text-xs font-mono text-slate-400 block">Current Rank</span>
              <span className="text-lg font-black text-emerald-400">1st Dan Black Belt</span>
            </div>
          </div>
        </Reveal>

        {/* Achievements Grid */}
        {achievements.length > 0 ? (
          <StaggerGrid stagger={0.08} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {achievements.map((ach) => (
              <StaggerItem key={ach.id} className="h-full">
                <CertificateModal achievement={ach} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center text-sm text-muted">
            No achievements published yet.
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
