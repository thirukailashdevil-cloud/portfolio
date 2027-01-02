"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { AlertTriangle } from "lucide-react";

export function AdminLayoutClient({
  children,
  supabaseConfigured = true,
  publicSiteUrl = "/",
}: {
  children: React.ReactNode;
  supabaseConfigured?: boolean;
  publicSiteUrl?: string;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auth views render cleanly without CMS chrome (including rewritten clean paths on admin host)
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/reset-password" ||
    pathname === "/admin/login" ||
    pathname === "/admin/reset-password"
  ) {
    return <>{children}</>;
  }

  const getHeaderInfo = () => {
    const clean = pathname.replace(/^\/admin/, "");
    switch (clean) {
      case "/dashboard":
        return { title: "Dashboard Overview", subtitle: "Live Supabase Telemetry & Quick Shortcuts" };
      case "/home":
        return { title: "Home Page & Hero Editor", subtitle: "Logo, greeting, name, hero pills, info cards & portrait" };
      case "/about":
        return { title: "About Me Management", subtitle: "Independent biography, portrait, strengths, highlights & preview" };
      case "/gallery":
        return { title: "Gallery & Collections", subtitle: "Homepage banner settings and curated media browser" };
      case "/profile":
        return { title: "Profile Management", subtitle: "Core personal identity record" };
      case "/projects":
        return { title: "Projects Management", subtitle: "Curate professional & personal showcases" };
      case "/skills":
        return { title: "Technical Skills CMS", subtitle: "Manage categories and engineering competencies" };
      case "/experience":
        return { title: "Experience & Timeline", subtitle: "Internships and leadership milestones" };
      case "/education":
        return { title: "Education Management", subtitle: "Degrees, academic status, and institutions" };
      case "/achievements":
        return { title: "Achievements & Accolades", subtitle: "Martial arts titles and certificates" };
      case "/resume":
        return { title: "Resume Versioning", subtitle: "Upload and publish active PDF resumes" };
      case "/messages":
        return { title: "Contact Inquiries", subtitle: "Review and manage visitor messages" };
      case "/social-links":
        return { title: "Social Links Directory", subtitle: "Manage public profiles and connections" };
      case "/theme":
        return { title: "Theme & Color Panel", subtitle: "Dark & Light palettes, presets, and contrast protection" };
      case "/website-settings":
        return { title: "Central Website Settings", subtitle: "Configure hero, branding, sections, and SEO" };
      case "/activity-logs":
        return { title: "Admin Activity Audit Logs", subtitle: "Track administrative operations" };
      default:
        return { title: "Admin CMS Control", subtitle: "R.N. THIRUKAILASH Administration" };
    }
  };

  const { title, subtitle } = getHeaderInfo();

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`transition-all duration-300 flex flex-col min-h-screen ${
          collapsed ? "sm:pl-20" : "sm:pl-64"
        }`}
      >
        <AdminHeader
          title={title}
          subtitle={subtitle}
          publicSiteUrl={publicSiteUrl}
          onMobileMenuToggle={() => setMobileOpen((v) => !v)}
        />
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {!supabaseConfigured && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Supabase environment variables are missing or contain placeholders. Configure{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
              </span>
            </div>
          )}
          <RouteTransition variant="admin">{children}</RouteTransition>
        </main>
      </div>
    </div>
  );
}
