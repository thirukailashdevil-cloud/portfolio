import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { FloatingSocialRail } from "@/components/public/FloatingSocialRail";
import { ScrollProgressBar, BackToTop } from "@/components/motion/ScrollChrome";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { AmbientParallaxBg } from "@/components/motion/PremiumFX";
import { getSocialLinks, getSiteSettings, getProfile } from "@/lib/db/queries";
import { isSupabaseConfigured } from "@/lib/env";
import { AlertTriangle } from "lucide-react";

export async function PublicLayout({
  children,
  flushTop = false,
  hideChrome = false,
}: {
  children: React.ReactNode;
  flushTop?: boolean;
  hideChrome?: boolean;
}) {
  const [socialLinks, brandingSettings, profile] = await Promise.all([
    getSocialLinks(),
    getSiteSettings("branding"),
    getProfile(),
  ]);

  const configured = isSupabaseConfigured();

  return (
    <SmoothScroll>
      <div className="flex flex-col min-h-screen relative bg-background text-foreground transition-colors duration-300">
        <AmbientParallaxBg />
        <ScrollProgressBar />

        {!hideChrome && (
          <>
            <Navbar
              socialLinks={socialLinks}
              email={profile.email}
              location={profile.location}
              tagline={brandingSettings?.tagline || profile.brand_statement}
            />
            <FloatingSocialRail socialLinks={socialLinks} />
          </>
        )}

        <main
          className={`flex-1 relative z-10 ${
            hideChrome ? "" : flushTop ? "pt-16 sm:pt-20" : "pt-24 sm:pt-28 pb-16"
          }`}
        >
          {!configured && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 pt-4">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-500 dark:text-amber-300 flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Preview Mode:</strong> Supabase environment variables are not configured yet. Connect{" "}
                  <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-foreground/10">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  and{" "}
                  <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-foreground/10">
                    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                  </code>{" "}
                  to serve live database records.
                </span>
              </div>
            </div>
          )}
          <RouteTransition variant="public">{children}</RouteTransition>
        </main>

        {!hideChrome && (
          <Footer
            socialLinks={socialLinks}
            tagline={brandingSettings?.tagline || profile.brand_statement}
            email={profile.email}
            location={profile.location}
            brandStatement={brandingSettings?.footer_credit || profile.short_intro}
          />
        )}
        <BackToTop />
      </div>
    </SmoothScroll>
  );
}
