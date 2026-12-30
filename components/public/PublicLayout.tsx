import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { ScrollProgressBar, BackToTop } from "@/components/motion/ScrollChrome";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { getSocialLinks, getSiteSettings, getProfile } from "@/lib/db/queries";
import { isSupabaseConfigured } from "@/lib/env";
import { AlertTriangle } from "lucide-react";

export async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [socialLinks, brandingSettings, profile] = await Promise.all([
    getSocialLinks(),
    getSiteSettings("branding"),
    getProfile(),
  ]);

  const configured = isSupabaseConfigured();

  return (
    <div className="flex flex-col min-h-screen relative">
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1 pt-24 sm:pt-28 pb-16">
        {!configured && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Preview Mode:</strong> Supabase environment variables are not configured yet. Connect{" "}
                <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/10 dark:bg-white/10">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>{" "}
                to serve live database records, authentication, and contact submissions.
              </span>
            </div>
          </div>
        )}
        <RouteTransition variant="public">{children}</RouteTransition>
      </main>
      <Footer
        socialLinks={socialLinks}
        tagline={profile.brand_statement}
        email={profile.email}
        location={profile.location}
        brandStatement={brandingSettings?.footer_credit || profile.short_intro}
      />
      <BackToTop />
    </div>
  );
}
