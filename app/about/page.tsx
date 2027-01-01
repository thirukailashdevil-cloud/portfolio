import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { PublicLayout } from "@/components/public/PublicLayout";
import { AboutView } from "@/components/public/AboutView";
import { Reveal } from "@/components/motion/Reveal";
import { getProfile, getEducation, getSiteSettings } from "@/lib/db/queries";
import { resolveAboutContent } from "@/lib/branding";
import { EyeOff, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [profile, educationList, aboutRaw, sectionsRaw] = await Promise.all([
    getProfile(),
    getEducation(),
    getSiteSettings("about"),
    getSiteSettings("sections"),
  ]);

  const about = resolveAboutContent(aboutRaw, sectionsRaw?.about);

  return (
    <PublicLayout>
      {about.is_visible ? (
        <AboutView profile={profile} about={about} educationList={educationList} />
      ) : (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Reveal className="rounded-3xl elevated-card p-12 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0066FF]/15 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF]">
              <EyeOff className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-foreground">
              About Section Currently Hidden
            </h1>
            <p className="text-sm text-muted max-w-md mx-auto">
              This section is temporarily disabled by the portfolio administrator.
            </p>
            <TransitionLink
              href="/"
              transitionLabel="Home"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-electric text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return Home</span>
            </TransitionLink>
          </Reveal>
        </div>
      )}
    </PublicLayout>
  );
}
