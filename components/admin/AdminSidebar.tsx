"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { RTLogo } from "@/components/ui/RTLogo";
import { logoutAdminAction } from "@/lib/actions/auth";
import { MOTION_EASE } from "@/lib/motion";
import {
  LayoutDashboard,
  Home,
  User,
  Info,
  FolderGit2,
  Images,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  FileText,
  Mail,
  Share2,
  Palette,
  Settings,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const ADMIN_NAV = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Home", href: "/admin/home", icon: Home },
  { name: "About Me", href: "/admin/about", icon: Info },
  { name: "Projects", href: "/admin/projects", icon: FolderGit2 },
  { name: "Gallery", href: "/admin/gallery", icon: Images },
  { name: "Skills", href: "/admin/skills", icon: Code2 },
  { name: "Resume", href: "/admin/resume", icon: FileText },
  { name: "Experience", href: "/admin/experience", icon: Briefcase },
  { name: "Education", href: "/admin/education", icon: GraduationCap },
  { name: "Achievements", href: "/admin/achievements", icon: Award },
  { name: "Messages", href: "/admin/messages", icon: Mail },
  { name: "Social Links", href: "/admin/social-links", icon: Share2 },
  { name: "Theme & Colors", href: "/admin/theme", icon: Palette },
  { name: "Profile", href: "/admin/profile", icon: User },
  { name: "Website Settings", href: "/admin/website-settings", icon: Settings },
  { name: "Activity Logs", href: "/admin/activity-logs", icon: History },
];

export function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    await logoutAdminAction();
    router.push("/admin/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const sidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border">
          <div className="flex items-center gap-3 overflow-hidden">
            <RTLogo size="sm" href="/admin/dashboard" showWordmark={false} />
            {(!collapsed || isMobileDrawer) && (
              <div className="truncate">
                <span className="font-bold text-sm text-foreground block truncate">
                  R.N. THIRUKAILASH
                </span>
                <span className="text-[10px] font-mono text-[#00E5FF] uppercase tracking-wider block">
                  Admin CMS
                </span>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg border border-border text-muted hover:text-foreground"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg border border-border text-muted hover:text-foreground hover:bg-muted-background transition-colors hidden sm:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        <nav
          aria-label="Admin navigation"
          className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]"
        >
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={true}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  active
                    ? "bg-[#0066FF] text-white shadow-[0_0_20px_-6px_rgba(0,102,255,0.85)]"
                    : "text-muted hover:text-foreground hover:bg-background-alt"
                }`}
                title={collapsed && !isMobileDrawer ? item.name : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {(!collapsed || isMobileDrawer) && (
                  <span className="truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-border">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
          title={collapsed && !isMobileDrawer ? "Sign Out" : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobileDrawer) && (
            <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden sm:flex fixed top-0 left-0 bottom-0 z-40 bg-card border-r border-border flex-col transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="sm:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: MOTION_EASE.out }}
              className="sm:hidden fixed top-0 left-0 bottom-0 z-50 w-64 bg-card border-r border-border shadow-2xl"
            >
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
